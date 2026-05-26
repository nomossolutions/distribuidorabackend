import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
});

export const createProductSchema = z.object({
  name: z.string().min(1),
  barcode: z.string().optional(),
  categoryId: z.number().int().positive().optional(),
  brand: z.string().optional(),
  description: z.string().optional(),
  cost: z.number().min(0).default(0),
  price: z.number().min(0).default(0),
  stock: z.number().int().min(0).default(0),
  minStock: z.number().int().min(0).default(0),
  maxStock: z.number().int().min(0).default(0),
  measureUnit: z.string().default("unidad"),
  active: z.boolean().default(true),
});

export const updateProductSchema = createProductSchema.partial();

export const createClientSchema = z.object({
  name: z.string().min(1),
  businessName: z.string().optional(),
  ruc: z.string().optional(),
  dni: z.string().optional(),
  email: z.string().email().optional(),
  phone: z.string().optional(),
  address: z.string().optional(),
  creditLimit: z.number().min(0).default(0),
  discount: z.number().min(0).max(100).default(0),
  notes: z.string().optional(),
  active: z.boolean().default(true),
});

export const updateClientSchema = createClientSchema.partial();

export const createEmployeeSchema = z.object({
  name: z.string().min(1),
  dni: z.string().optional(),
  email: z.string().email(),
  phone: z.string().optional(),
  address: z.string().optional(),
  position: z.string().optional(),
  horasTrabajadas: z.number().int().min(0).default(0),
  precioPorHora: z.number().min(0).default(0),
  sueldoTotal: z.number().min(0).default(0),
  password: z.string().min(6),
  role: z.enum(["ADMIN", "EMPLOYEE"]).default("EMPLOYEE"),
  active: z.boolean().default(true),
});

export const updateEmployeeSchema = createEmployeeSchema.partial();

export const saleItemSchema = z.object({
  productId: z.number().int().positive(),
  quantity: z.number().int().positive(),
  price: z.number().min(0),
});

export const createSaleSchema = z.object({
  clientId: z.number().int().positive(),
  employeeId: z.number().int().positive(),
  paymentMethod: z.enum(["CASH", "CARD", "TRANSFER"]),
  items: z.array(saleItemSchema).min(1),
  discount: z.number().min(0).default(0),
  notes: z.string().optional(),
});

export const createSupplierSchema = z.object({
  name: z.string().min(1),
  businessName: z.string().optional(),
  ruc: z.string().optional(),
  email: z.string().email().optional(),
  phone: z.string().optional(),
  address: z.string().optional(),
  notes: z.string().optional(),
  active: z.boolean().default(true),
});

export const updateSupplierSchema = createSupplierSchema.partial();

export const createCategorySchema = z.object({
  name: z.string().min(1),
});

export const updateCategorySchema = createCategorySchema.partial();

export const createPurchaseSchema = z.object({
  supplierId: z.number().int().positive(),
  productId: z.number().int().positive(),
  quantity: z.number().int().positive(),
  cost: z.number().min(0),
  invoiceNumber: z.string().optional(),
  paymentMethod: z.enum(["CASH", "CARD", "TRANSFER"]),
  notes: z.string().optional(),
});

export const updatePurchaseSchema = createPurchaseSchema.partial();
