export function isDeepDifferent(a: unknown, b: unknown): boolean {
  if (Object.is(a, b)) return false;

  if (typeof a !== typeof b) return true;

  if (typeof a !== "object" || a === null || b === null) return a !== b;

  if (Array.isArray(a) !== Array.isArray(b)) return true;

  if (Array.isArray(a)) {
    if (a.length !== (b as unknown[]).length) return true;
    return a.some((val, i) => isDeepDifferent(val, (b as unknown[])[i]));
  }

  const aKeys = Object.keys(a as object);
  const bKeys = Object.keys(b as object);
  if (aKeys.length !== bKeys.length) return true;

  return aKeys.some((key) =>
    isDeepDifferent(
      (a as Record<string, unknown>)[key],
      (b as Record<string, unknown>)[key]
    )
  );
}
