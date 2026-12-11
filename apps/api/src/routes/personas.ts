import type { FastifyInstance } from "fastify";
import { personaFilterSchema } from "@acme/shared";
import { db } from "../db.js";

export async function personaRoutes(app: FastifyInstance) {
  app.get<{ Querystring: Record<string, string | string[]> }>("/personas", async (request, reply) => {
    if (Object.values(request.query).some(Array.isArray)) {
      return reply.status(400).send({ error: "Query parameters must not be repeated" });
    }

    const parsed = personaFilterSchema.safeParse(request.query);
    if (!parsed.success) {
      return reply.status(400).send({ error: parsed.error.flatten() });
    }

    return db.personas.search(parsed.data);
  });

  app.get<{ Params: { id: string } }>("/personas/:id", async (request, reply) => {
    const persona = db.personas.getById(request.params.id);
    if (!persona) {
      return reply.status(404).send({ error: "Persona not found" });
    }
    return persona;
  });
}
