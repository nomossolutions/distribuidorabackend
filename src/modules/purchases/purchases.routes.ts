import { Router, Request, Response } from "express";
import { prisma } from "../../shared/prisma";
import { authenticate, authorize } from "../../middleware/auth.middleware";
import { validate } from "../../middleware/validate.middleware";
import { createPurchaseSchema } from "../../shared/validations";

const router = Router();

router.use(authenticate, authorize("ADMIN"));

router.get("/", async (_req: Request, res: Response) => {
  const purchases = await prisma.purchase.findMany({
    include: { product: true, supplier: true },
  });
  res.json(purchases);
});

router.get("/:id", async (req: Request, res: Response) => {
  const purchase = await prisma.purchase.findUnique({
    where: { id: Number(req.params.id) },
    include: { product: true, supplier: true },
  });
  if (!purchase) { res.status(404).json({ error: "Compra no encontrada" }); return; }
  res.json(purchase);
});

router.put("/:id", validate(createPurchaseSchema), async (req: Request, res: Response) => {
  const { productId, quantity, cost, invoiceNumber, paymentMethod, notes } = req.body;
  const subtotal = quantity * cost;
  const tax = subtotal * 0.18;
  const total = subtotal + tax;

  const purchase = await prisma.purchase.update({
    where: { id: Number(req.params.id) },
    data: { productId, quantity, cost, invoiceNumber, paymentMethod, subtotal, tax, total, notes },
    include: { supplier: true, product: true },
  });
  res.json(purchase);
});

router.put("/:id/cancel", async (req: Request, res: Response) => {
  const purchase = await prisma.purchase.update({
    where: { id: Number(req.params.id) },
    data: { status: "CANCELLED" },
  });
  res.json(purchase);
});

router.delete("/:id", async (req: Request, res: Response) => {
  await prisma.purchase.delete({ where: { id: Number(req.params.id) } });
  res.status(204).send();
});

router.post("/", validate(createPurchaseSchema), async (req: Request, res: Response) => {
  const { supplierId, productId, quantity, cost, invoiceNumber, paymentMethod, notes } = req.body;

  const subtotal = quantity * cost;
  const tax = subtotal * 0.18;
  const total = subtotal + tax;

  const purchase = await prisma.purchase.create({
    data: {
      supplierId,
      productId,
      quantity,
      cost,
      invoiceNumber,
      paymentMethod,
      subtotal,
      tax,
      total,
      notes,
    },
    include: { supplier: true, product: true },
  });

  await prisma.product.update({
    where: { id: productId },
    data: { stock: { increment: quantity } },
  });

  res.status(201).json(purchase);
});

export default router;
