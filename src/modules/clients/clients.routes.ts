import { Router, Request, Response } from "express";
import { prisma } from "../../shared/prisma";
import { authenticate, authorize } from "../../middleware/auth.middleware";
import { validate } from "../../middleware/validate.middleware";
import { createClientSchema, updateClientSchema } from "../../shared/validations";

const router = Router();

router.use(authenticate);

router.get("/", async (_req: Request, res: Response) => {
  const clients = await prisma.client.findMany();
  res.json(clients);
});

router.get("/:id", async (req: Request, res: Response) => {
  const client = await prisma.client.findUnique({
    where: { id: Number(req.params.id) },
  });
  if (!client) { res.status(404).json({ error: "Cliente no encontrado" }); return; }
  res.json(client);
});

router.post("/", authorize("ADMIN"), validate(createClientSchema), async (req: Request, res: Response) => {
  const client = await prisma.client.create({ data: req.body });
  res.status(201).json(client);
});

router.put("/:id", authorize("ADMIN"), validate(updateClientSchema), async (req: Request, res: Response) => {
  const client = await prisma.client.update({
    where: { id: Number(req.params.id) },
    data: req.body,
  });
  res.json(client);
});

router.delete("/:id", authorize("ADMIN"), async (req: Request, res: Response) => {
  await prisma.client.delete({ where: { id: Number(req.params.id) } });
  res.status(204).send();
});

export default router;
