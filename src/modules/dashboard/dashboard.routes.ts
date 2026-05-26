import { Router, Request, Response } from "express";
import { prisma } from "../../shared/prisma";
import { authenticate } from "../../middleware/auth.middleware";

const router = Router();
router.use(authenticate);

router.get("/", async (_req: Request, res: Response) => {
  const [
    totalProducts,
    totalClients,
    totalEmployees,
    totalSuppliers,
    monthlySales,
    salesByCategory,
    topProducts,
    recentSales,
    lowStockProducts,
  ] = await Promise.all([
    prisma.product.count({ where: { active: true } }),
    prisma.client.count({ where: { active: true } }),
    prisma.employee.count({ where: { active: true } }),
    prisma.supplier.count({ where: { active: true } }),
    prisma.$queryRawUnsafe<
      { month: string; total: number; count: number }[]
    >(
      `SELECT to_char("createdAt", 'YYYY-MM') as month, SUM(total) as total, COUNT(*)::int as count
       FROM "Sale" WHERE status = 'COMPLETED'
       GROUP BY month ORDER BY month ASC LIMIT 12`
    ),
    prisma.$queryRawUnsafe<
      { categoryId: number | null; categoryName: string; total: number }[]
    >(
      `SELECT p."categoryId", COALESCE(c.name, 'Sin categoría') as "categoryName", SUM(si.quantity * si.price) as total
       FROM "SaleItem" si
       JOIN "Product" p ON p.id = si."productId"
       LEFT JOIN "Category" c ON c.id = p."categoryId"
       JOIN "Sale" s ON s.id = si."saleId" AND s.status = 'COMPLETED'
       GROUP BY p."categoryId", c.name
       ORDER BY total DESC`
    ),
    prisma.saleItem.groupBy({
      by: ["productId"],
      _sum: { quantity: true },
      orderBy: { _sum: { quantity: "desc" } },
      take: 5,
    }),
    prisma.sale.findMany({
      where: { status: "COMPLETED" },
      orderBy: { createdAt: "desc" },
      take: 5,
      include: {
        client: { select: { name: true } },
        employee: { select: { name: true } },
      },
    }),
    prisma.product.findMany({
      where: { active: true, stock: { lte: prisma.product.fields.minStock } },
      orderBy: { stock: "asc" },
      take: 10,
    }),
  ]);

  const topProductIds = topProducts.map((p) => p.productId);
  const products =
    topProductIds.length > 0
      ? await prisma.product.findMany({
          where: { id: { in: topProductIds } },
        })
      : [];

  const topProductsData = topProducts.map((p) => ({
    productId: p.productId,
    productName:
      products.find((pr) => pr.id === p.productId)?.name ?? "Desconocido",
    totalSold: p._sum.quantity ?? 0,
  }));

  res.json({
    summary: {
      totalProducts,
      totalClients,
      totalEmployees,
      totalSuppliers,
    },
    monthlySales,
    salesByCategory,
    topProducts: topProductsData,
    recentSales: recentSales.map((s) => ({
      id: s.id,
      total: s.total,
      clientName: s.client.name,
      employeeName: s.employee.name,
      createdAt: s.createdAt,
    })),
    lowStock: lowStockProducts.map((p) => ({
      id: p.id,
      name: p.name,
      stock: p.stock,
      minStock: p.minStock,
    })),
  });
});

export default router;
