import { Router, Request, Response } from "express";
import { prisma } from "../../shared/prisma";
import { authenticate, authorize } from "../../middleware/auth.middleware";
import { validate } from "../../middleware/validate.middleware";
import { createProductSchema, updateProductSchema } from "../../shared/validations";

const router = Router();

router.use(authenticate);

router.get("/", async (_req: Request, res: Response) => {
  const products = await prisma.product.findMany();
  res.json(products);
});

router.get("/:id", async (req: Request, res: Response) => {
  const product = await prisma.product.findUnique({
    where: { id: Number(req.params.id) },
  });
  if (!product) { res.status(404).json({ error: "Producto no encontrado" }); return; }
  res.json(product);
});

router.post("/", authorize("ADMIN"), validate(createProductSchema), async (req: Request, res: Response) => {
  const product = await prisma.product.create({ data: req.body });
  res.status(201).json(product);
});

router.put("/:id", authorize("ADMIN"), validate(updateProductSchema), async (req: Request, res: Response) => {
  const product = await prisma.product.update({
    where: { id: Number(req.params.id) },
    data: req.body,
  });
  res.json(product);
});

router.delete("/:id", authorize("ADMIN"), async (req: Request, res: Response) => {
  await prisma.product.delete({ where: { id: Number(req.params.id) } });
  res.status(204).send();
});

export default router;
