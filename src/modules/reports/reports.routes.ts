import { Router, Request, Response } from "express";
import { prisma } from "../../shared/prisma";
import { authenticate } from "../../middleware/auth.middleware";

const router = Router();
router.use(authenticate);

router.get("/sales-summary", async (_req: Request, res: Response) => {
  const [totalSales, totalRevenue, monthlySales, topProducts, salesByEmployee] = await Promise.all([
    prisma.sale.count({ where: { status: "COMPLETED" } }),
    prisma.sale.aggregate({ where: { status: "COMPLETED" }, _sum: { total: true } }),
    prisma.$queryRawUnsafe<{ month: string; total: number; count: bigint }[]>(
      `SELECT to_char("createdAt", 'YYYY-MM') as month, SUM(total) as total, COUNT(*)::int as count
       FROM "Sale" WHERE status = 'COMPLETED' GROUP BY month ORDER BY month DESC LIMIT 12`
    ),
    prisma.saleItem.groupBy({
      by: ["productId"],
      _sum: { quantity: true },
      orderBy: { _sum: { quantity: "desc" } },
      take: 10,
    }),
    prisma.sale.groupBy({
      by: ["employeeId"],
      where: { status: "COMPLETED" },
      _sum: { total: true },
      _count: { id: true },
    }),
  ]);

  const topProductIds = topProducts.map((p) => p.productId);
  const products = topProductIds.length > 0
    ? await prisma.product.findMany({ where: { id: { in: topProductIds } } })
    : [];

  const topProductsData = topProducts.map((p) => ({
    productId: p.productId,
    productName: products.find((pr) => pr.id === p.productId)?.name ?? "Desconocido",
    totalSold: p._sum.quantity ?? 0,
  }));

  res.json({
    totalSales,
    totalRevenue: totalRevenue._sum.total ?? 0,
    monthlySales,
    topProducts: topProductsData,
    salesByEmployee,
  });
});

router.get("/purchases-summary", async (_req: Request, res: Response) => {
  const [totalPurchases, totalCost, monthlyPurchases, topSuppliers] = await Promise.all([
    prisma.purchase.count({ where: { status: "COMPLETED" } }),
    prisma.purchase.aggregate({ where: { status: "COMPLETED" }, _sum: { total: true } }),
    prisma.$queryRawUnsafe<{ month: string; total: number; count: bigint }[]>(
      `SELECT to_char("createdAt", 'YYYY-MM') as month, SUM(total) as total, COUNT(*)::int as count
       FROM "Purchase" WHERE status = 'COMPLETED' GROUP BY month ORDER BY month DESC LIMIT 12`
    ),
    prisma.purchase.groupBy({
      by: ["supplierId"],
      where: { status: "COMPLETED" },
      _sum: { total: true },
      _count: { id: true },
      orderBy: { _sum: { total: "desc" } },
      take: 5,
    }),
  ]);

  const supplierIds = topSuppliers.map((s) => s.supplierId);
  const suppliers = supplierIds.length > 0
    ? await prisma.supplier.findMany({ where: { id: { in: supplierIds } } })
    : [];

  const topSuppliersData = topSuppliers.map((s) => ({
    supplierId: s.supplierId,
    supplierName: suppliers.find((su) => su.id === s.supplierId)?.name ?? "Desconocido",
    totalSpent: s._sum.total ?? 0,
    purchaseCount: s._count.id,
  }));

  res.json({
    totalPurchases,
    totalCost: totalCost._sum.total ?? 0,
    monthlyPurchases,
    topSuppliers: topSuppliersData,
  });
});

router.get("/inventory", async (_req: Request, res: Response) => {
  const products = await prisma.product.findMany({
    where: { active: true },
    include: { category: true },
    orderBy: { stock: "asc" },
  });

  const lowStock = products.filter((p) => p.stock <= p.minStock);
  const totalValue = products.reduce((sum, p) => sum + p.cost * p.stock, 0);

  res.json({ lowStock, totalProducts: products.length, totalValue, allProducts: products });
});

router.get("/financial", async (_req: Request, res: Response) => {
  const [revenue, cost, sales, purchases] = await Promise.all([
    prisma.sale.aggregate({ where: { status: "COMPLETED" }, _sum: { total: true } }),
    prisma.purchase.aggregate({ where: { status: "COMPLETED" }, _sum: { total: true } }),
    prisma.sale.aggregate({ where: { status: "COMPLETED" }, _sum: { subtotal: true } }),
    prisma.purchase.aggregate({ where: { status: "COMPLETED" }, _sum: { subtotal: true } }),
  ]);

  const totalRevenue = revenue._sum.total ?? 0;
  const totalCost = cost._sum.total ?? 0;
  const grossProfit = totalRevenue - totalCost;
  const margin = totalRevenue > 0 ? (grossProfit / totalRevenue) * 100 : 0;

  res.json({
    totalRevenue,
    totalCost,
    grossProfit,
    margin: Math.round(margin * 100) / 100,
    totalSales: sales._sum.subtotal ?? 0,
    totalPurchases: purchases._sum.subtotal ?? 0,
  });
});

export default router;
