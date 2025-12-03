/**
 * Acorta un color HEX/HEXA lo máximo posible.
 * Ejemplos:
 *  "#ffffffff"  -> "#fff"
 *  "#ff0000ff"  -> "#f00"
 *  "#112233"    -> "#123"
 *  "#1234"      -> "#123"   (alfa = f → opaco, se borra)
 *  "#ff000080"  -> "#ff000080" (alfa ≠ ff, no se toca)
 */
export function compressHex(input: string): string {
  const hex = input.trim().toLowerCase();

  if (!hex.startsWith("#")) return input;

  const raw = hex.slice(1);

  // formatos válidos: 3,4,6,8 dígitos
  if (![3, 4, 6, 8].includes(raw.length)) return hex;

  // helper para #rrggbb[#aa] → ["rr","gg","bb","aa?"]
  const toPairs = (str: string) =>
    str.length % 2 === 0 ? str.match(/../g)! : str.split("");

  const pairs = toPairs(raw);

  // ---- CASOS ----
  switch (raw.length) {
    case 3: // #rgb
      return hex; // no se puede achicar más

    case 4: {
      // #rgba
      const [r, g, b, a] = pairs;
      if (a === "f") return `#${r}${g}${b}`; // alfa opaco → #rgb
      return hex;
    }

    case 6: {
      // #rrggbb
      const short = pairs.every((p) => p[0] === p[1]);
      return short ? `#${pairs.map((p) => p[0]).join("")}` : hex;
    }

    case 8: {
      // #rrggbbaa
      const [r, g, b, a] = pairs;

      // alfa totalmente opaco → volvemos a comprobar la versión sin alfa
      if (a === "ff") return compressHex(`#${r}${g}${b}`);

      // alfa presente: intentamos formato #rgba
      const short = pairs.every((p) => p[0] === p[1]);
      return short ? `#${pairs.map((p) => p[0]).join("")}` : hex;
    }

    default:
      return hex; // nunca llega, pero por las dudas
  }
}
