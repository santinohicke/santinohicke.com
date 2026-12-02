/** Índice de cada nombre esperado dentro de la lista que expone el WASM. Nunca por posición fija. */
export function indexByName<K extends string>(
  actual: readonly string[],
  expected: readonly K[],
): Record<K, number> {
  const out = {} as Record<K, number>;
  for (const key of expected) {
    const i = actual.indexOf(key);
    if (i < 0)
      throw new Error(
        `el WASM de Icarus no expone el campo "${key}": volvé a correr scripts/sync-icarus.mjs`,
      );
    out[key] = i;
  }
  return out;
}
