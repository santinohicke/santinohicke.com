// Port de `crearESP32()` (alertar/presentacion/visual/src/main.js, repo propio, MIT).
// Cambios: PCB negra mate en vez de azul y piezas de KiCad (CC-BY-SA 4.0) desde `esp32.glb`,
// que `scripts/build-esp32.mjs` generó una vez de los .wrl. Unidades: milímetros, Y arriba.
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { MeshoptDecoder } from "three/addons/libs/meshopt_decoder.module.js";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";

/** Radio del círculo que envuelve la placa girando sobre Y (media diagonal de 55 × 28 mm). */
export const RADIO_PLACA = 31;
/** Altura del centro de la placa: el punto al que mira la cámara. */
export const CENTRO_Y = 2;

const mat = (color: number, extra: THREE.MeshStandardMaterialParameters = {}) =>
  new THREE.MeshStandardMaterial({ color, roughness: 0.6, metalness: 0.1, ...extra });

function caja(w: number, h: number, d: number, material: THREE.Material, r = 0.02): THREE.Mesh {
  const radio = Math.min(r, w / 2, h / 2, d / 2);
  return new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 3, radio), material);
}

function serigrafia(): THREE.Mesh {
  const canvas = document.createElement("canvas");
  canvas.width = 1100;
  canvas.height = 560;
  const g = canvas.getContext("2d");
  if (g) {
    g.fillStyle = "#e8e8e8"; // --board-silk
    g.textBaseline = "middle";
    g.font = "700 26px 'IBM Plex Mono', ui-monospace, monospace";
    g.fillText("SANTINOHICKE", 360, 290);
    g.font = "500 22px 'IBM Plex Mono', ui-monospace, monospace";
    g.fillText("REV 2026", 360, 324);
    g.font = "600 22px 'IBM Plex Mono', ui-monospace, monospace";
    g.fillText("BOOT", 226, 120);
    g.fillText("EN", 226, 440);
  }
  const textura = new THREE.CanvasTexture(canvas);
  textura.colorSpace = THREE.SRGBColorSpace;
  textura.anisotropy = 4;
  const plano = new THREE.Mesh(
    new THREE.PlaneGeometry(55, 28),
    new THREE.MeshBasicMaterial({
      map: textura,
      transparent: true,
      opacity: 0.78,
      depthWrite: false,
      toneMapped: false,
    }),
  );
  plano.rotation.x = -Math.PI / 2;
  plano.position.y = 1.62;
  return plano;
}

/** Arma el DevKitC con las tres piezas del `.glb` (`modulo`, `usb`, `pines`). */
export function crearESP32(piezas: THREE.Object3D): THREE.Group {
  const pieza = (nombre: string): THREE.Group => {
    const nodo = piezas.getObjectByName(nombre);
    if (!nodo) throw new Error(`esp32.glb sin la pieza «${nombre}»`);
    const envoltura = new THREE.Group(); // la cuantización deja una transformación en el nodo: no se pisa
    envoltura.add(nodo.clone());
    envoltura.traverse((o) => {
      // La zona de la antena del módulo viene azul en KiCad: acá es negra, como el resto de la placa.
      if (!(o instanceof THREE.Mesh) || !(o.material instanceof THREE.MeshStandardMaterial)) return;
      const { r, b } = o.material.color;
      if (b > 0.04 && b > r * 3) {
        o.material = o.material.clone();
        o.material.color.set(0x15171c);
      }
    });
    return envoltura;
  };

  const mm = new THREE.Group();
  // PCB negra mate (--board-bg).
  const pcb = caja(55, 1.6, 28, mat(0x111214, { roughness: 0.82, metalness: 0 }), 0.6);
  pcb.position.y = 0.8;
  mm.add(pcb);
  mm.add(serigrafia());

  const modulo = pieza("modulo");
  modulo.position.set(13, 1.6, 0);
  mm.add(modulo);
  const usb = pieza("usb");
  usb.position.set(-25.5, 1.6, 0);
  mm.add(usb);
  for (const z of [-12.7, 12.7]) {
    // Pines hacia abajo (la parte larga), con el plástico bajo la placa y la punta corta asomando arriba.
    const pines = pieza("pines");
    pines.rotation.x = Math.PI;
    pines.position.set(0, 2.6, z);
    mm.add(pines);
  }
  for (const z of [-8, 8]) {
    // botones EN y BOOT
    const boton = caja(3.5, 1.4, 6, mat(0xb8bcc2, { metalness: 0.75, roughness: 0.3 }), 0.3);
    boton.position.set(-19, 2.3, z);
    mm.add(boton);
  }
  const uart = caja(5, 0.9, 5, mat(0x1c1e22, { roughness: 0.35 }), 0.2); // CP2102 USB-UART
  uart.position.set(-13, 2.05, 0);
  mm.add(uart);
  const reg = caja(3.6, 1.5, 6.5, mat(0x1c1e22, { roughness: 0.4 }), 0.2); // regulador 3,3 V
  reg.position.set(-4.5, 2.35, -5.5);
  mm.add(reg);
  const disip = caja(1.4, 0.4, 3.2, mat(0xcfd4da, { metalness: 0.85, roughness: 0.25 }), 0.1);
  disip.position.set(-6.8, 1.8, -5.5);
  mm.add(disip);
  const matSmd = mat(0xc89b62, { roughness: 0.4, metalness: 0.3 });
  for (const [x, z] of [
    [-8.5, 4.5],
    [-8.5, 7],
    [-17.5, -4],
    [-3.5, 4.5],
  ] as const) {
    const smd = caja(1.8, 0.8, 1.0, matSmd, 0.15);
    smd.position.set(x, 2.0, z);
    mm.add(smd);
  }
  const led = caja(
    1.6,
    0.8,
    0.8,
    mat(0xff3b30, { emissive: 0xff2a1a, emissiveIntensity: 1.1 }),
    0.2,
  );
  led.position.set(-14, 2, -10);
  mm.add(led);

  // Centrada en el origen para que la cámara orbite el medio de la placa.
  const g = new THREE.Group();
  g.add(mm);
  const caja3 = new THREE.Box3().setFromObject(g);
  const c = caja3.getCenter(new THREE.Vector3());
  mm.position.set(-c.x, -CENTRO_Y, -c.z);
  return g;
}

export async function cargarPiezas(url: string): Promise<THREE.Object3D> {
  const loader = new GLTFLoader();
  loader.setMeshoptDecoder(MeshoptDecoder);
  const gltf = await loader.loadAsync(url);
  return gltf.scene;
}
