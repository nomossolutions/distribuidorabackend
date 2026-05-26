import { Router, Request, Response } from "express";
import { prisma } from "../../shared/prisma";
import { authenticate } from "../../middleware/auth.middleware";
import { validate } from "../../middleware/validate.middleware";
import { createSaleSchema } from "../../shared/validations";

const router = Router();

router.use(authenticate);

router.get("/", async (_req: Request, res: Response) => {
  const sales = await prisma.sale.findMany({
    include: { client: true, employee: true, items: { include: { product: true } } },
  });
  res.json(sales);
});

router.get("/:id", async (req: Request, res: Response) => {
  const sale = await prisma.sale.findUnique({
    where: { id: Number(req.params.id) },
    include: { client: true, employee: true, items: { include: { product: true } } },
  });
  if (!sale) { res.status(404).json({ error: "Venta no encontrada" }); return; }
  res.json(sale);
});

router.put("/:id/cancel", authenticate, async (req: Request, res: Response) => {
  const sale = await prisma.sale.update({
    where: { id: Number(req.params.id) },
    data: { status: "CANCELLED" },
  });
  res.json(sale);
});

router.delete("/:id", authenticate, async (req: Request, res: Response) => {
  await prisma.saleItem.deleteMany({ where: { saleId: Number(req.params.id) } });
  await prisma.sale.delete({ where: { id: Number(req.params.id) } });
  res.status(204).send();
});

router.post("/", validate(createSaleSchema), async (req: Request, res: Response) => {
  const { clientId, employeeId, paymentMethod, items, discount, notes } = req.body;

  const subtotal = items.reduce(
    (sum: number, item: { quantity: number; price: number }) => sum + item.quantity * item.price,
    0
  );
  const tax = subtotal * 0.18;
  const total = subtotal + tax - discount;

  const sale = await prisma.sale.create({
    data: {
      clientId,
      employeeId,
      paymentMethod,
      status: "COMPLETED",
      subtotal,
      tax,
      discount,
      total,
      notes,
      items: {
        create: items.map((item: { productId: number; quantity: number; price: number }) => ({
          productId: item.productId,
          quantity: item.quantity,
          price: item.price,
        })),
      },
    },
    include: { items: true, client: true, employee: true },
  });

  res.status(201).json(sale);
});

export default router;
