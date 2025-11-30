// lib/withCookiesResponse.ts

export type SameSiteValue = "Strict" | "Lax" | "None" | string;

export type CookieAttributes = {
  path?: string | undefined;
  domain?: string | undefined;
  sameSite?: SameSiteValue | undefined;
  secure?: boolean | undefined;
  httpOnly?: boolean | undefined;
};

export type CookieSetOptions = CookieAttributes & {
  name: string;
  value: string;
  maxAge?: number;
  expires?: Date;
};

export type CookieDeleteOptions = CookieAttributes & {
  name: string;
};

export type CookieResponse = Response & {
  cookies: {
    set(options: CookieSetOptions): void;
    delete(options: CookieDeleteOptions): void;
  };
  finalize(): Response;
};

export function withCookieResponse(body: any, init: ResponseInit = {}): CookieResponse {
  const cookies: string[] = [];

  const formatCookie = ({
    name,
    value,
    path = "/",
    domain,
    sameSite,
    secure,
    httpOnly,
    maxAge,
    expires,
  }: CookieSetOptions) => {
    const parts = [`${name}=${value}`];

    if (path) parts.push(`Path=${path}`);
    if (domain) parts.push(`Domain=${domain}`);
    if (maxAge !== undefined) parts.push(`Max-Age=${maxAge}`);
    if (expires) parts.push(`Expires=${expires.toUTCString()}`);
    if (sameSite) parts.push(`SameSite=${sameSite}`);
    if (secure) parts.push("Secure");
    if (httpOnly) parts.push("HttpOnly");

    return parts.join("; ");
  };

  const res = new Response(JSON.stringify(body), {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(init.headers || {}),
    },
  });

  return Object.assign(res, {
    cookies: {
      set(options: CookieSetOptions) {
        cookies.push(formatCookie(options));
      },

      delete({ name, path = "/", domain, sameSite, secure, httpOnly }: CookieDeleteOptions) {
        cookies.push(
          formatCookie({
            name,
            value: "",
            path,
            domain,
            sameSite,
            secure,
            httpOnly: httpOnly ?? true,
            maxAge: 0,
            expires: new Date(0),
          })
        );
      },
    },

    finalize() {
      const headers = new Headers(res.headers);

      cookies.forEach((c) => headers.append("Set-Cookie", c));

      return new Response(res.body, {
        status: res.status,
        statusText: res.statusText,
        headers,
      });
    },
  }) as CookieResponse;
}
