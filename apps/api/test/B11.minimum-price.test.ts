import type { Persona } from "@acme/shared";
import { afterAll, beforeAll, expect, it } from "vitest";
import { buildApp, type App } from "./helpers.js";

let app: App;
beforeAll(async () => {
  app = await buildApp();
});
afterAll(() => app.close());

it("keeps personas at or above the minimum price", async () => {
  const all = await app.inject({ method: "GET", url: "/personas" });
  const personas = all.json<Persona[]>();

  const minimum = 89.99;
  const response = await app.inject({ method: "GET", url: `/personas?minPrice=${minimum}` });
  expect(response.statusCode).toBe(200);
  const expected = personas.filter((persona) => persona.price >= minimum);
  expect(expected.length).toBeGreaterThan(0);
  expect(response.json<Persona[]>().map((persona) => persona.id)).toEqual(expected.map((persona) => persona.id));
});

it("accepts zero as the minimum price", async () => {
  const all = await app.inject({ method: "GET", url: "/personas" });
  const response = await app.inject({ method: "GET", url: "/personas?minPrice=0" });

  expect(response.statusCode).toBe(200);
  expect(response.json<Persona[]>().map((persona) => persona.id)).toEqual(all.json<Persona[]>().map((persona) => persona.id));
});
