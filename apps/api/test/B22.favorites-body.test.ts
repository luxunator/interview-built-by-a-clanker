import { afterAll, beforeAll, expect, it } from "vitest";
import { buildApp, newUser, type App } from "./helpers.js";

let app: App;
beforeAll(async () => {
  app = await buildApp();
});
afterAll(() => app.close());

it.each([
  ["no body", undefined],
  ["JSON null", "null"],
  ["missing personaId", {}],
  ["numeric personaId", { personaId: 1 }],
  ["empty personaId", { personaId: "" }],
])("rejects %s with 400", async (_name, payload) => {
  const user = await newUser(app);
  const headers = typeof payload === "string"
    ? { ...user.headers, "content-type": "application/json" }
    : user.headers;
  const response = await app.inject({ method: "POST", url: "/favorites", headers, payload });

  expect(response.statusCode).toBe(400);
  expect(response.json()).toEqual({ error: "personaId is required" });
});

it("accepts a valid personaId", async () => {
  const user = await newUser(app);
  const response = await app.inject({
    method: "POST",
    url: "/favorites",
    headers: user.headers,
    payload: { personaId: "p-001" },
  });

  expect(response.statusCode).toBe(200);
  expect(response.json()).toEqual({ success: true });
});
