import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { buildApp, type App } from "./helpers.js";

// B55: ENFORCE_AUTH=false switched authentication off entirely.
vi.hoisted(() => {
  process.env.ENFORCE_AUTH = "false";
});

describe("B55 auth cannot be switched off", () => {
  let app: App;
  beforeAll(async () => {
    app = await buildApp();
  });
  afterAll(async () => {
    delete process.env.ENFORCE_AUTH;
    await app.close();
  });

  it("still rejects /cart without a token", async () => {
    const res = await app.inject({ method: "GET", url: "/cart" });
    expect(res.statusCode).toBe(401);
  });
});
