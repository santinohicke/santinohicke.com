// Escena de three del ESP32: se importa recién cuando la sección de contacto se acerca (ver element.ts).
import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { fitDistance } from "../../lib/esp32/framing";
import type { Esp32Mode } from "../../lib/esp32/mode";
import { cargarPiezas, crearESP32, RADIO_PLACA } from "./model";

const FOV = 30;
/** Ángulo vertical inicial (desde el cenit) y su rango cuando el puntero no es táctil. */
const POLAR = 1.0;
const POLAR_MIN = 0.55;
const POLAR_MAX = 1.3;
/** Azimut inicial: el mismo del póster (scripts/build-esp32.mjs --poster). */
const AZIMUT = -0.45;

export interface Esp32Live {
  dispose: () => void;
}

export async function mountEsp32(
  host: HTMLElement,
  mode: Esp32Mode,
  glbUrl: string,
  onLost: () => void,
): Promise<Esp32Live> {
  const piezas = await cargarPiezas(glbUrl);

  const canvas = document.createElement("canvas");
  canvas.className = "esp32__canvas";
  canvas.setAttribute("aria-hidden", "true");
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setClearColor(0x000000, 0);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.55;
  pmrem.dispose();
  scene.add(new THREE.HemisphereLight(0xd6e0ee, 0x20242b, 0.8));
  const key = new THREE.DirectionalLight(0xffffff, 1.8);
  key.position.set(-30, 60, 40);
  scene.add(key);
  const rim = new THREE.DirectionalLight(0x8da7ff, 2.2); // el tono del acento, de contraluz
  rim.position.set(40, 25, -50);
  scene.add(rim);

  const placa = crearESP32(piezas);
  scene.add(placa);

  const camera = new THREE.PerspectiveCamera(FOV, 1, 1, 600);
  const controls = new OrbitControls(camera, canvas);
  controls.enableZoom = false;
  controls.enablePan = false;
  controls.minPolarAngle = mode.lockPolar ? POLAR : POLAR_MIN;
  controls.maxPolarAngle = mode.lockPolar ? POLAR : POLAR_MAX;
  controls.autoRotate = mode.autoRotate;
  controls.autoRotateSpeed = 1;
  // OrbitControls pone `touch-action: none`: con `pan-y` el scroll vertical del celu sigue andando.
  canvas.style.touchAction = "pan-y";

  let distancia = fitDistance(RADIO_PLACA, FOV, 1);
  const orientar = (): void => {
    camera.position.setFromSphericalCoords(distancia, POLAR, AZIMUT);
    camera.lookAt(0, 0, 0);
  };
  orientar();
  controls.update();

  const resize = (): void => {
    const { width, height } = host.getBoundingClientRect();
    if (width < 1 || height < 1) return;
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    distancia = fitDistance(RADIO_PLACA, FOV, camera.aspect);
    camera.position.setLength(distancia);
    request();
  };

  let visible = false;
  let raf = 0;
  // Al soltarla, la inclinación vuelve despacio a la de fábrica (POLAR) mientras sigue girando sola.
  let returning = false;
  const spherical = new THREE.Spherical();
  const volverInclinacion = (): void => {
    spherical.setFromVector3(camera.position);
    const delta = POLAR - spherical.phi;
    if (Math.abs(delta) < 0.002) {
      spherical.phi = POLAR;
      returning = false;
    } else {
      spherical.phi += delta * 0.025;
    }
    camera.position.setFromSpherical(spherical);
    camera.lookAt(0, 0, 0);
  };
  const frame = (): void => {
    raf = 0;
    if (!visible || document.hidden) return;
    if (returning) volverInclinacion();
    controls.update();
    renderer.render(scene, camera);
    // Con reduced motion no hay loop: se redibuja solo al rotar a mano o al cambiar de tamaño.
    if (controls.autoRotate || returning) request();
  };
  function request(): void {
    if (!raf && visible && !document.hidden) raf = requestAnimationFrame(frame);
  }

  controls.addEventListener("start", () => {
    controls.autoRotate = false; // mientras la arrastran, la mueve solo la mano
    returning = false;
  });
  controls.addEventListener("end", () => {
    if (!mode.autoRotate) return; // reduced motion: queda donde la dejaron
    controls.autoRotate = true;
    returning = true;
    request();
  });
  controls.addEventListener("change", request);

  const io = new IntersectionObserver((entries) => {
    visible = entries.some((e) => e.isIntersecting);
    if (visible) request();
  });
  const ro = new ResizeObserver(resize);
  const onVisibility = (): void => request();
  const onLost_ = (event: Event): void => {
    event.preventDefault();
    onLost();
  };
  canvas.addEventListener("webglcontextlost", onLost_);
  document.addEventListener("visibilitychange", onVisibility);

  host.append(canvas);
  resize();
  renderer.render(scene, camera); // primer cuadro antes de mostrar el canvas: sin parpadeo
  io.observe(host);
  ro.observe(host);

  const dispose = (): void => {
    if (raf) cancelAnimationFrame(raf);
    raf = 0;
    visible = false;
    io.disconnect();
    ro.disconnect();
    controls.dispose();
    document.removeEventListener("visibilitychange", onVisibility);
    canvas.removeEventListener("webglcontextlost", onLost_);
    scene.traverse((o) => {
      if (!(o instanceof THREE.Mesh)) return;
      o.geometry.dispose();
      const materials: THREE.Material[] = Array.isArray(o.material) ? o.material : [o.material];
      for (const m of materials) {
        if (m instanceof THREE.MeshStandardMaterial || m instanceof THREE.MeshBasicMaterial)
          m.map?.dispose();
        m.dispose();
      }
    });
    scene.environment?.dispose();
    renderer.dispose();
    canvas.remove();
  };
  return { dispose };
}
