import "dotenv/config";
import { PrismaClient } from "../src/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import bcrypt from "bcryptjs";

const adapter = new PrismaPg({
  connectionString: process.env.DATABASE_URL!,
});

const prisma = new PrismaClient({ adapter });

async function main() {
  console.log("Seeding database...");

  // Clean existing data
  await prisma.saleItem.deleteMany();
  await prisma.sale.deleteMany();
  await prisma.purchase.deleteMany();
  await prisma.product.deleteMany();
  await prisma.category.deleteMany();
  await prisma.client.deleteMany();
  await prisma.employee.deleteMany();
  await prisma.supplier.deleteMany();
  await prisma.user.deleteMany();

  // Users
  const adminPassword = await bcrypt.hash("admin123", 10);
  const employeePassword = await bcrypt.hash("empleado123", 10);

  await prisma.user.createMany({
    data: [
      { email: "admin@distribuidora.com", password: adminPassword, name: "Admin Principal", role: "ADMIN" },
      { email: "empleado1@distribuidora.com", password: employeePassword, name: "Juan Pérez", role: "EMPLOYEE" },
      { email: "empleado2@distribuidora.com", password: employeePassword, name: "María García", role: "EMPLOYEE" },
    ],
  });

  // Categories
  const categories = await Promise.all([
    prisma.category.create({ data: { name: "Bebidas" } }),
    prisma.category.create({ data: { name: "Lácteos" } }),
    prisma.category.create({ data: { name: "Limpieza" } }),
    prisma.category.create({ data: { name: "Snacks" } }),
    prisma.category.create({ data: { name: "Despensa" } }),
  ]);

  // Products
  const products = await Promise.all([
    prisma.product.create({
      data: { name: "Coca-Cola 2L", barcode: "7801234567890", categoryId: categories[0].id, brand: "Coca-Cola", cost: 8.50, price: 12.00, stock: 100, minStock: 20, maxStock: 200, measureUnit: "unidad" },
    }),
    prisma.product.create({
      data: { name: "Agua Mineral 1.5L", barcode: "7801234567891", categoryId: categories[0].id, brand: "Nestlé", cost: 3.00, price: 5.00, stock: 80, minStock: 15, maxStock: 150, measureUnit: "unidad" },
    }),
    prisma.product.create({
      data: { name: "Leche Entera 1L", barcode: "7801234567892", categoryId: categories[1].id, brand: "La Serenísima", cost: 6.00, price: 9.50, stock: 60, minStock: 10, maxStock: 100, measureUnit: "unidad" },
    }),
    prisma.product.create({
      data: { name: "Yogurt Natural 200g", barcode: "7801234567893", categoryId: categories[1].id, brand: "La Serenísima", cost: 2.50, price: 4.00, stock: 40, minStock: 10, maxStock: 80, measureUnit: "unidad" },
    }),
    prisma.product.create({
      data: { name: "Detergente 500ml", barcode: "7801234567894", categoryId: categories[2].id, brand: "Ariel", cost: 7.00, price: 11.00, stock: 50, minStock: 10, maxStock: 100, measureUnit: "unidad" },
    }),
    prisma.product.create({
      data: { name: "Lavandina 1L", barcode: "7801234567895", categoryId: categories[2].id, brand: "Ayudín", cost: 3.50, price: 6.00, stock: 70, minStock: 15, maxStock: 120, measureUnit: "unidad" },
    }),
    prisma.product.create({
      data: { name: "Papas Fritas 150g", barcode: "7801234567896", categoryId: categories[3].id, brand: "Lays", cost: 4.00, price: 7.00, stock: 90, minStock: 20, maxStock: 150, measureUnit: "unidad" },
    }),
    prisma.product.create({
      data: { name: "Barra de Cereal", barcode: "7801234567897", categoryId: categories[3].id, brand: "Granix", cost: 1.80, price: 3.00, stock: 120, minStock: 30, maxStock: 200, measureUnit: "unidad" },
    }),
    prisma.product.create({
      data: { name: "Arroz 1kg", barcode: "7801234567898", categoryId: categories[4].id, brand: "Gallo", cost: 5.00, price: 8.00, stock: 40, minStock: 10, maxStock: 80, measureUnit: "bolsa" },
    }),
    prisma.product.create({
      data: { name: "Fideos Tallarín 500g", barcode: "7801234567899", categoryId: categories[4].id, brand: "Matarazzo", cost: 3.00, price: 5.50, stock: 60, minStock: 15, maxStock: 100, measureUnit: "paquete" },
    }),
  ]);

  // Clients
  await prisma.client.createMany({
    data: [
      { name: "Carlos López", ruc: "20123456789", email: "carlos@email.com", phone: "999888777", address: "Av. Principal 123", creditLimit: 5000, discount: 5 },
      { name: "Ana Martínez", dni: "12345678", email: "ana@email.com", phone: "999777666", address: "Calle Secundaria 456", creditLimit: 2000, discount: 0 },
      { name: "Distribuidora del Sur", businessName: "Distribuidora del Sur SRL", ruc: "20987654321", email: "info@delsur.com", phone: "999666555", address: "Av. Industrial 789", creditLimit: 15000, discount: 10 },
    ],
  });

  // Suppliers
  await prisma.supplier.createMany({
    data: [
      { name: "Coca-Cola FEMSA", businessName: "Coca-Cola FEMSA S.A.", ruc: "20111111111", email: "ventas@cocacola.com", phone: "800111222", address: "Av. Industrial 1000" },
      { name: "La Serenísima", businessName: "Mastellone Hermanos S.A.", ruc: "20222222222", email: "ventas@serenisima.com", phone: "800333444", address: "Ruta 8 Km 200" },
      { name: "Procter & Gamble", businessName: "Procter & Gamble Argentina SRL", ruc: "20333333333", email: "ventas@pg.com", phone: "800555666", address: "Av. del Libertador 500" },
    ],
  });

  // Employees
  await prisma.employee.createMany({
    data: [
      { name: "Juan Pérez", dni: "30123456", email: "juan@distribuidora.com", phone: "111222333", address: "Calle Trabajo 100", position: "Vendedor", horasTrabajadas: 160, precioPorHora: 15, sueldoTotal: 2400, role: "EMPLOYEE" },
      { name: "María García", dni: "30654321", email: "maria@distribuidora.com", phone: "444555666", address: "Av. Empleado 200", position: "Vendedora", horasTrabajadas: 160, precioPorHora: 18, sueldoTotal: 2880, role: "EMPLOYEE" },
    ],
  });

  // Purchases
  const employees = await prisma.employee.findMany();
  const suppliers = await prisma.supplier.findMany();

  await prisma.purchase.create({
    data: {
      supplierId: suppliers[0].id,
      productId: products[0].id,
      quantity: 50,
      cost: 8.50,
      invoiceNumber: "FACT-001",
      paymentMethod: "TRANSFER",
      subtotal: 425,
      tax: 76.50,
      total: 501.50,
      status: "COMPLETED",
    },
  });

  await prisma.purchase.create({
    data: {
      supplierId: suppliers[1].id,
      productId: products[2].id,
      quantity: 30,
      cost: 6.00,
      invoiceNumber: "FACT-002",
      paymentMethod: "CASH",
      subtotal: 180,
      tax: 32.40,
      total: 212.40,
      status: "COMPLETED",
    },
  });

  // Sales
  const clients = await prisma.client.findMany();

  const sale1 = await prisma.sale.create({
    data: {
      clientId: clients[0].id,
      employeeId: employees[0].id,
      paymentMethod: "CASH",
      status: "COMPLETED",
      subtotal: 31,
      tax: 5.58,
      discount: 0,
      total: 36.58,
      items: {
        create: [
          { productId: products[0].id, quantity: 2, price: 12 },
          { productId: products[6].id, quantity: 1, price: 7 },
        ],
      },
    },
  });

  const sale2 = await prisma.sale.create({
    data: {
      clientId: clients[2].id,
      employeeId: employees[1].id,
      paymentMethod: "TRANSFER",
      status: "COMPLETED",
      subtotal: 55.50,
      tax: 9.99,
      discount: 5.55,
      total: 59.94,
      items: {
        create: [
          { productId: products[2].id, quantity: 3, price: 9.50 },
          { productId: products[8].id, quantity: 2, price: 8 },
          { productId: products[4].id, quantity: 1, price: 11 },
        ],
      },
    },
  });

  console.log("Seed completed successfully!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
