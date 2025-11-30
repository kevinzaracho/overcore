// Función 1: extraer el número de un string tipo calc(...)
export function extractNumberFromCalc(input: string): number {
  const match = input.match(/calc\(\s*([0-9.]+)rem/i);
  if (!match) {
    throw new Error(
      `Formato inválido, no se encontró un número en el string: ${input}`
    );
  }
  return parseFloat(match[1]);
}

// Función 2: generar el string calc(...) a partir del número
export function generateCalcString(value: number): string {
  return `calc(${value}rem * var(--mantine-scale))`;
}
