// Convierte una sola vez los .wrl de KiCad (CC-BY-SA 4.0) a public/models/esp32.glb optimizado.
// No corre en CI: el .glb y el póster se commitean. Uso:
//   node scripts/build-esp32.mjs [carpeta-con-los-.wrl]   -> public/models/esp32.glb
//   node scripts/build-esp32.mjs --poster                 -> public/models/esp32-poster.webp
// La carpeta por defecto es la de la presentación de AlertAR (repo hermano de este).
// `--poster` necesita `dist/` (npm run build) y Chromium de Playwright: saca el póster de la escena real.
//
// Pieza por pieza reproduce `kicad()` de alertar/presentacion/visual/src/main.js:
//   Z arriba y 1 unidad = 2,54 mm  ->  Y arriba, en milímetros, centrado en X/Z y apoyado en y = 0.
// Además hornea la orientación (`tam()` + rotaciones de crearESP32) y la clase de material
// (dorado / metal / plástico), así el runtime solo coloca las piezas.
import fs from "node:fs";
import path from "node:path";
import { Document, NodeIO } from "@gltf-transform/core";
import { EXTMeshoptCompression, KHRMeshQuantization } from "@gltf-transform/extensions";
import { dedup, join, prune, quantize, reorder, meshopt, weld } from "@gltf-transform/functions";
import { MeshoptEncoder } from "meshoptimizer";
import * as THREE from "three";
import { VRMLLoader } from "three/examples/jsm/loaders/VRMLLoader.js";

const ARGS = process.argv.slice(2).filter((a) => !a.startsWith("--"));
const ROOT = path.resolve(import.meta.dirname, "..");
// Por defecto se busca junto al repo (checkout principal) o dos niveles arriba (worktree en .worktrees/).
const REL = "Github/alertar/presentacion/visual/modelos";
const SRC = path.resolve(
  ARGS[0] ??
    [path.join(ROOT, "..", REL), path.join(ROOT, "../..", "..", REL)].find((p) =>
      fs.existsSync(p),
    ) ??
    path.join(ROOT, "..", REL),
);
const OUT = path.join(ROOT, "public/models/esp32.glb");

// nombre del nodo -> archivo, y cómo se acomoda cada pieza (igual que crearESP32).
const PIEZAS = [
  { nombre: "modulo", archivo: "ESP32-WROOM-32.wrl", girar: (t) => t.z > t.x },
  { nombre: "usb", archivo: "USB_Micro-B_Molex_47346-0001.wrl", girar: (t) => t.x > t.z },
  { nombre: "pines", archivo: "PinHeader_1x19_P2.54mm_Vertical.wrl", girar: (t) => t.z > t.x },
];

const tam = (o) => new THREE.Box3().setFromObject(o).getSize(new THREE.Vector3());

function kicad(texto) {
  const loader = new VRMLLoader();
  const crudo = loader.parse(texto, "");
  crudo.rotation.x = -Math.PI / 2;
  crudo.scale.setScalar(2.54);
  const envoltura = new THREE.Group();
  envoltura.add(crudo);
  envoltura.updateMatrixWorld(true);
  const b = new THREE.Box3().setFromObject(envoltura);
  const c = b.getCenter(new THREE.Vector3());
  crudo.position.set(-c.x, -b.min.y, -c.z);
  return envoltura;
}

function claseMaterial(color) {
  const dorado = color.r > 0.6 && color.g > 0.45 && color.b < 0.35;
  const metal = dorado || (color.r > 0.55 && color.g > 0.55 && color.b > 0.55);
  return {
    metalness: dorado ? 0.88 : metal ? 0.78 : 0.12,
    roughness: metal ? 0.26 : 0.48,
  };
}

async function construirGlb() {
  const doc = new Document();
  doc.createBuffer();
  const escena = doc.createScene("esp32");
  const materiales = new Map();

  function material(color) {
    const clave = color.getHexString();
    let m = materiales.get(clave);
    if (!m) {
      const { metalness, roughness } = claseMaterial(color);
      // Se guarda el valor tal como lo usa el original (el color de three en espacio de trabajo).
      m = doc
        .createMaterial(`kicad-${clave}`)
        .setBaseColorFactor([color.r, color.g, color.b, 1])
        .setMetallicFactor(metalness)
        .setRoughnessFactor(roughness);
      materiales.set(clave, m);
    }
    return m;
  }

  for (const pieza of PIEZAS) {
    const grupo = kicad(fs.readFileSync(path.join(SRC, pieza.archivo), "utf8"));
    if (pieza.girar(tam(grupo))) grupo.rotation.y = Math.PI / 2;
    grupo.updateMatrixWorld(true);
    // La rotación de y puede mover el centro: se vuelve a centrar en X/Z y a apoyar en y = 0.
    const caja = new THREE.Box3().setFromObject(grupo);
    const centro = caja.getCenter(new THREE.Vector3());
    const ajuste = new THREE.Matrix4().makeTranslation(-centro.x, -caja.min.y, -centro.z);

    const nodo = doc.createNode(pieza.nombre);
    const malla = doc.createMesh(pieza.nombre);
    grupo.traverse((o) => {
      if (!o.isMesh) return;
      const mundo = new THREE.Matrix4().multiplyMatrices(ajuste, o.matrixWorld);
      const geo = o.geometry.clone().applyMatrix4(mundo);
      const prim = doc
        .createPrimitive()
        .setAttribute(
          "POSITION",
          doc
            .createAccessor()
            .setType("VEC3")
            .setArray(new Float32Array(geo.attributes.position.array)),
        )
        .setMaterial(material(o.material.color));
      if (geo.attributes.normal)
        prim.setAttribute(
          "NORMAL",
          doc
            .createAccessor()
            .setType("VEC3")
            .setArray(new Float32Array(geo.attributes.normal.array)),
        );
      if (geo.index)
        prim.setIndices(
          doc.createAccessor().setType("SCALAR").setArray(new Uint32Array(geo.index.array)),
        );
      malla.addPrimitive(prim);
    });
    nodo.setMesh(malla);
    escena.addChild(nodo);
  }

  await MeshoptEncoder.ready;
  await doc.transform(
    prune(),
    dedup(),
    weld(),
    join({ keepMeshes: true }),
    quantize({ quantizePosition: 14, quantizeNormal: 10 }),
    reorder({ encoder: MeshoptEncoder }),
    meshopt({ encoder: MeshoptEncoder, level: "high" }),
  );

  fs.mkdirSync(path.dirname(OUT), { recursive: true });
  await new NodeIO()
    .registerExtensions([KHRMeshQuantization, EXTMeshoptCompression])
    .registerDependencies({ "meshopt.encoder": MeshoptEncoder })
    .write(OUT, doc);
  const bytes = fs.statSync(OUT).size;
  console.log(`${path.relative(ROOT, OUT)}: ${bytes} B (${(bytes / 1024).toFixed(1)} KB)`);
}

async function construirPoster() {
  const { chromium } = await import("@playwright/test");
  const { preview } = await import("astro");
  const sharp = (await import("sharp")).default;
  const W = 1200;
  const H = 900;
  const server = await preview({ root: ROOT, logLevel: "silent", server: { port: 4417 } });
  const browser = await chromium.launch({
    args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"],
  });
  try {
    const page = await browser.newPage({
      viewport: { width: W, height: H },
      reducedMotion: "reduce", // sin autorrotación: el póster queda en el azimut inicial de scene.ts
    });
    await page.goto(`http://localhost:${server.port}/`);
    await page.locator("#contacto").scrollIntoViewIfNeeded();
    await page.waitForSelector('esp32-model[data-state="live"]');
    // Solo la placa, a tamaño de póster y sobre fondo transparente.
    await page.addStyleTag({
      content: `html, body { background: transparent !important; }
        body::before, body::after { display: none !important; }
        body * { visibility: hidden !important; }
        esp32-model, esp32-model * { visibility: visible !important; }
        esp32-model { position: fixed !important; inset: 0 auto auto 0 !important;
          inline-size: ${W}px !important; block-size: ${H}px !important; z-index: 99999; }
        .esp32__poster { display: none !important; }`,
    });
    // En headless el navegador solo produce cuadros cuando se pide una captura: se piden unas
    // descartables para que corran el ResizeObserver de la escena y el redibujo antes de la buena.
    for (let i = 0; i < 3; i++) {
      await page.screenshot({ clip: { x: 0, y: 0, width: 8, height: 8 } });
      await page.waitForTimeout(250);
    }
    const png = await page.screenshot({
      omitBackground: true,
      clip: { x: 0, y: 0, width: W, height: H },
    });
    const out = path.join(ROOT, "public/models/esp32-poster.webp");
    await sharp(png).webp({ quality: 84, alphaQuality: 90, effort: 6 }).toFile(out);
    console.log(`${path.relative(ROOT, out)}: ${fs.statSync(out).size} B`);
  } finally {
    await browser.close();
    await server.stop();
  }
}

if (process.argv.includes("--poster")) await construirPoster();
else await construirGlb();
