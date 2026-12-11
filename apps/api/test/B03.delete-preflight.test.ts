import { afterAll, beforeAll, expect, it } from "vitest";
import { buildApp, type App } from "./helpers.js";

let app: App;
beforeAll(async () => {
  app = await buildApp();
});
afterAll(() => app.close());

it("advertises DELETE in the cart preflight", async () => {
  const response = await app.inject({
    method: "OPTIONS",
    url: "/cart/x",
    headers: {
      origin: "http://localhost:5173",
      "access-control-request-method": "DELETE",
    },
  });

  expect(response.statusCode).toBe(204);
  expect(response.headers["access-control-allow-methods"]?.split(/,\s*/)).toContain("DELETE");
});
