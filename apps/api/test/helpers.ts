import { buildApp } from "../src/app.js";

export type App = Awaited<ReturnType<typeof buildApp>>;

let n = 0;

/** Registers a fresh user and returns its token, id and auth header. */
export async function newUser(app: App, overrides: Record<string, string> = {}) {
  n += 1;
  const body = {
    username: `user${n}x${Date.now() % 100000}`,
    email: `u${n}.${Date.now()}@example.com`,
    password: "secret123",
    ...overrides,
  };
  const res = await app.inject({ method: "POST", url: "/auth/register", payload: body });
  const json = res.json();
  return {
    res,
    body,
    token: json.token as string,
    id: json.user?.id as string,
    headers: { authorization: `Bearer ${json.token}` },
  };
}

export { buildApp };
