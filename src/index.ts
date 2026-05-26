import "dotenv/config";
import express, { Request, Response } from "express";
import { errorHandler } from "./middleware/error.middleware";
import authRoutes from "./modules/auth/auth.routes";
import productRoutes from "./modules/products/products.routes";
import clientRoutes from "./modules/clients/clients.routes";
import employeeRoutes from "./modules/employees/employees.routes";
import saleRoutes from "./modules/sales/sales.routes";
import purchaseRoutes from "./modules/purchases/purchases.routes";
import supplierRoutes from "./modules/suppliers/suppliers.routes";
import categoryRoutes from "./modules/categories/categories.routes";
import reportRoutes from "./modules/reports/reports.routes";
import payrollRoutes from "./modules/payroll/payroll.routes";
import dashboardRoutes from "./modules/dashboard/dashboard.routes";

const app = express();
const PORT = process.env.PORT ?? 3000;

app.use(express.json());

app.get("/", (_req: Request, res: Response) => {
  res.json({ message: "API Distribuidora" });
});

app.use("/auth", authRoutes);
app.use("/products", productRoutes);
app.use("/clients", clientRoutes);
app.use("/employees", employeeRoutes);
app.use("/sales", saleRoutes);
app.use("/purchases", purchaseRoutes);
app.use("/suppliers", supplierRoutes);
app.use("/categories", categoryRoutes);
app.use("/reports", reportRoutes);
app.use("/payroll", payrollRoutes);
app.use("/dashboard", dashboardRoutes);

app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
