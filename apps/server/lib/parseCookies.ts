export type CookieRecord = { name: string; value: string };

export type ParsedCookies = {
  get(name: string): CookieRecord | undefined;
  getAll(): CookieRecord[];
  has(name: string): boolean;
};

export function parseCookies(req: Request): ParsedCookies {
  const header = req.headers.get("cookie") || "";
  const map = new Map<string, string>();

  header.split(";").forEach((pair) => {
    const [name, ...rest] = pair.trim().split("=");
    if (!name) return;
    map.set(name, rest.join("="));
  });

  return {
    get(name: string) {
      const value = map.get(name);
      if (!value) return undefined;
      return { name, value };
    },
    getAll() {
      return [...map.entries()].map(([name, value]) => ({ name, value }));
    },
    has(name: string) {
      return map.has(name);
    },
  };
}
