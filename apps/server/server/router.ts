import { readdirSync, statSync } from "fs";
import path from "path";
import url from "url";

const API_DIR = path.join(process.cwd(), "api");

function walk(dir: string): string[] {
  let result: string[] = [];
  for (const file of readdirSync(dir)) {
    const full = path.join(dir, file);
    if (statSync(full).isDirectory()) {
      result = result.concat(walk(full));
    } else if (file === "route.ts" || file === "route.js") {
      result.push(full);
    }
  }
  return result;
}

function fileToRoute(file: string): string {
  let route = file.replace(API_DIR, "").replace(/\/route\.(ts|js)$/, "");
  route = route.replace(/\[(.+?)\]/g, ":$1"); // dynamic param
  return "/api" + route;
}

export async function loadRoutes() {
  const files = walk(API_DIR);

  const routes = [];
  for (const file of files) {
    const mod = await import(url.pathToFileURL(file).href);

    const route = fileToRoute(file);
    const paramNames = [...route.matchAll(/:([^\/]+)/g)].map((m) => m[1]);
    const regex = new RegExp("^" + route.replace(/:([^\/]+)/g, "([^/]+)") + "$");

    routes.push({
      route,
      handlers: mod,
      paramNames,
      regex,
    });
  }

  return routes;
}

export function matchRoute(routes: any[], pathname: string) {
  for (const r of routes) {
    const match = pathname.match(r.regex);
    if (!match) continue;

    const params: Record<string, string> = {};
    r.paramNames.forEach((name: string, i: number) => {
      const value = match[i + 1];
      if (value === undefined) {
        throw new Error(`Missing value for route parameter "${name}".`);
      }
      params[name] = value;
    });

    return { ...r, params };
  }
  return null;
}
