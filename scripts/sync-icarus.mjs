// Compila el WASM de Icarus desde la rama `main` de ../Icarus y lo copia a src/vendor/icarus/.
// Usa un `git worktree` temporal: no cambia la rama ni ensucia el árbol de trabajo de Icarus.
// Requiere cargo, el target wasm32-unknown-unknown y wasm-bindgen-cli. No corre en CI.
import { execFileSync } from "node:child_process";
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const raiz = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const icarus = resolve(raiz, process.env["ICARUS_DIR"] ?? "../Icarus");
const destino = join(raiz, "src", "vendor", "icarus");
const RAMA = "main";
const ARCHIVOS = [
  "icarus_wasm.js",
  "icarus_wasm.d.ts",
  "icarus_wasm_bg.wasm",
  "icarus_wasm_bg.wasm.d.ts",
];

function correr(cmd, args, opciones = {}) {
  return execFileSync(cmd, args, {
    stdio: ["ignore", "pipe", "inherit"],
    encoding: "utf8",
    ...opciones,
  });
}

if (!existsSync(join(icarus, ".git"))) {
  console.error(`No encuentro el repo de Icarus en ${icarus}`);
  process.exit(1);
}

const commit = correr("git", ["-C", icarus, "rev-parse", RAMA]).trim();
const trabajo = mkdtempSync(join(tmpdir(), "icarus-sync-"));
const arbol = join(trabajo, "src");
// El target de cargo vive fuera de Icarus y se reusa entre corridas (compilar desde cero es lento).
const target = join(tmpdir(), "icarus-sync-target");

try {
  correr("git", ["-C", icarus, "worktree", "add", "--detach", arbol, commit]);
  const entorno = { ...process.env, CARGO_TARGET_DIR: target };
  console.log(`Compilando icarus-wasm @ ${commit.slice(0, 7)} (${RAMA})…`);
  correr(
    "cargo",
    ["build", "-p", "icarus-wasm", "--release", "--target", "wasm32-unknown-unknown"],
    {
      cwd: arbol,
      env: entorno,
      stdio: "inherit",
    },
  );
  const salida = join(trabajo, "out");
  mkdirSync(salida);
  correr(
    "wasm-bindgen",
    [
      "--target",
      "web",
      "--out-dir",
      salida,
      join(target, "wasm32-unknown-unknown", "release", "icarus_wasm.wasm"),
    ],
    { cwd: arbol, env: entorno, stdio: "inherit" },
  );
  mkdirSync(destino, { recursive: true });
  for (const archivo of ARCHIVOS) copyFileSync(join(salida, archivo), join(destino, archivo));
  writeFileSync(join(destino, "VERSION"), `${commit}\n`);
  console.log(`Listo: ${ARCHIVOS.length} archivos en src/vendor/icarus/ (VERSION ${commit}).`);
} finally {
  try {
    correr("git", ["-C", icarus, "worktree", "remove", "--force", arbol]);
  } catch {
    // si el worktree no llegó a crearse no hay nada que quitar
  }
  correr("git", ["-C", icarus, "worktree", "prune"]);
  rmSync(trabajo, { recursive: true, force: true });
}
