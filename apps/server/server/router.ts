import { readdirSync, statSync } from "fs";
import path from "path";
import url from "url";

const API_DIR = path.join(process.cwd(), "api");

/**
 * HTTP method handler function type
 */
export type RouteHandler = (
  request: Request,
  context: RouteContext
) => Response | Promise<Response>;

/**
 * Context passed to route handlers
 */
export interface RouteContext {
  params: Record<string, string>;
}

/**
 * Route handlers object - maps HTTP methods to handler functions
 */
export interface RouteHandlers {
  GET?: RouteHandler;
  POST?: RouteHandler;
  PUT?: RouteHandler;
  PATCH?: RouteHandler;
  DELETE?: RouteHandler;
  OPTIONS?: RouteHandler;
  HEAD?: RouteHandler;
  [method: string]: RouteHandler | undefined;
}

/**
 * Loaded route definition
 */
export interface Route {
  /** The route pattern (e.g., "/api/projects/:projectId") */
  route: string;
  /** Handler functions for each HTTP method */
  handlers: RouteHandlers;
  /** Names of dynamic parameters in the route */
  paramNames: string[];
  /** Regex to match the route */
  regex: RegExp;
}

/**
 * Matched route with resolved parameters
 */
export interface MatchedRoute extends Route {
  params: Record<string, string>;
}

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

export async function loadRoutes(): Promise<Route[]> {
  const files = walk(API_DIR);

  const routes: Route[] = [];
  for (const file of files) {
    const mod = await import(url.pathToFileURL(file).href);

    const route = fileToRoute(file);
    const paramNames = [...route.matchAll(/:([^\/]+)/g)].map((m) => m[1]);
    const regex = new RegExp("^" + route.replace(/:([^\/]+)/g, "([^/]+)") + "$");

    routes.push({
      route,
      handlers: mod as RouteHandlers,
      paramNames,
      regex,
    });
  }

  return routes;
}

export function matchRoute(routes: Route[], pathname: string): MatchedRoute | null {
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
