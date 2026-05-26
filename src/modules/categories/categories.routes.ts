import { Router, Request, Response } from "express";
import { prisma } from "../../shared/prisma";
import { authenticate, authorize } from "../../middleware/auth.middleware";
import { validate } from "../../middleware/validate.middleware";
import { createCategorySchema, updateCategorySchema } from "../../shared/validations";

const router = Router();

router.use(authenticate, authorize("ADMIN"));

router.get("/:id", async (req: Request, res: Response) => {
  const category = await prisma.category.findUnique({ where: { id: Number(req.params.id) } });
  if (!category) { res.status(404).json({ error: "Categoría no encontrada" }); return; }
  res.json(category);
});

router.get("/", async (_req: Request, res: Response) => {
  const categories = await prisma.category.findMany();
  res.json(categories);
});

router.post("/", validate(createCategorySchema), async (req: Request, res: Response) => {
  const category = await prisma.category.create({ data: req.body });
  res.status(201).json(category);
});

router.put("/:id", validate(updateCategorySchema), async (req: Request, res: Response) => {
  const category = await prisma.category.update({
    where: { id: Number(req.params.id) },
    data: req.body,
  });
  res.json(category);
});

router.delete("/:id", async (req: Request, res: Response) => {
  await prisma.category.delete({ where: { id: Number(req.params.id) } });
  res.status(204).send();
});

export default router;
