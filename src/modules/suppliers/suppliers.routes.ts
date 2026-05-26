import { Router, Request, Response } from "express";
import { prisma } from "../../shared/prisma";
import { authenticate, authorize } from "../../middleware/auth.middleware";
import { validate } from "../../middleware/validate.middleware";
import { createSupplierSchema, updateSupplierSchema } from "../../shared/validations";

const router = Router();

router.use(authenticate, authorize("ADMIN"));

router.get("/", async (_req: Request, res: Response) => {
  const suppliers = await prisma.supplier.findMany();
  res.json(suppliers);
});

router.get("/:id", async (req: Request, res: Response) => {
  const supplier = await prisma.supplier.findUnique({
    where: { id: Number(req.params.id) },
  });
  if (!supplier) { res.status(404).json({ error: "Proveedor no encontrado" }); return; }
  res.json(supplier);
});

router.post("/", validate(createSupplierSchema), async (req: Request, res: Response) => {
  const supplier = await prisma.supplier.create({ data: req.body });
  res.status(201).json(supplier);
});

router.put("/:id", validate(updateSupplierSchema), async (req: Request, res: Response) => {
  const supplier = await prisma.supplier.update({
    where: { id: Number(req.params.id) },
    data: req.body,
  });
  res.json(supplier);
});

router.delete("/:id", async (req: Request, res: Response) => {
  await prisma.supplier.delete({ where: { id: Number(req.params.id) } });
  res.status(204).send();
});

export default router;
