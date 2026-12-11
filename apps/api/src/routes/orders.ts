import type { FastifyInstance } from "fastify";
import { db } from "../db.js";
import { authenticate } from "../middleware/auth.js";

export async function orderRoutes(app: FastifyInstance) {
  app.addHook("preHandler", authenticate);

  app.get("/orders", async (request) => {
    const { id: userId } = request.user as { id: string };
    return db.orders.getByUserId(userId);
  });

  app.get<{ Params: { id: string } }>("/orders/:id", async (request, reply) => {
    const { id: userId } = request.user as { id: string };
    const order = db.orders.getById(request.params.id);
    if (!order || order.userId !== userId) {
      return reply.status(404).send({ error: "Order not found" });
    }
    return order;
  });
}
