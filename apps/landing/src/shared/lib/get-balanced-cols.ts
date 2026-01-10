/**
 * Grid column balancing utility
 * 
 * Calculates optimal columns for even distribution in responsive grids.
 */

/**
 * Calculate optimal columns for even distribution
 * Given N items and max M columns, returns columns that minimize empty cells in last row
 * 
 * @param count - Total number of items
 * @param max - Maximum allowed columns
 * @returns Optimal column count
 */
export function getBalancedCols(count: number, max: number): number {
  if (count <= max) return count;
  const rows = Math.ceil(count / max);
  return Math.ceil(count / rows);
}
