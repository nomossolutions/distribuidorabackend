import { Router, Request, Response } from "express";
import bcrypt from "bcryptjs";
import { prisma } from "../../shared/prisma";
import { authenticate, authorize } from "../../middleware/auth.middleware";
import { validate } from "../../middleware/validate.middleware";
import { createEmployeeSchema, updateEmployeeSchema } from "../../shared/validations";

const router = Router();

router.use(authenticate, authorize("ADMIN"));

router.get("/", async (_req: Request, res: Response) => {
  const employees = await prisma.employee.findMany();
  res.json(employees);
});

router.get("/:id", async (req: Request, res: Response) => {
  const employee = await prisma.employee.findUnique({
    where: { id: Number(req.params.id) },
  });
  if (!employee) { res.status(404).json({ error: "Empleado no encontrado" }); return; }
  res.json(employee);
});

router.post("/", validate(createEmployeeSchema), async (req: Request, res: Response) => {
  const { password, name, email, role, active, ...employeeData } = req.body;

  const [existingUser, existingEmployee] = await Promise.all([
    prisma.user.findUnique({ where: { email } }),
    prisma.employee.findUnique({ where: { email } }),
  ]);
  if (existingUser || existingEmployee) {
    res.status(409).json({ error: `Ya existe un usuario con el email ${email}` });
    return;
  }

  const hashedPassword = await bcrypt.hash(password, 10);

  const employeeInput = {
    name, email, role, active, ...employeeData,
    sueldoTotal: employeeData.horasTrabajadas * employeeData.precioPorHora,
  };

  const [user, employee] = await Promise.all([
    prisma.user.create({
      data: { name, email, role, password: hashedPassword, active },
    }),
    prisma.employee.create({ data: employeeInput }),
  ]);
  res.status(201).json({ user, employee });
});

router.put("/:id", validate(updateEmployeeSchema), async (req: Request, res: Response) => {
  const data = { ...req.body };
  if (data.horasTrabajadas !== undefined || data.precioPorHora !== undefined) {
    const current = await prisma.employee.findUnique({ where: { id: Number(req.params.id) } });
    if (current) {
      data.sueldoTotal =
        (data.horasTrabajadas ?? current.horasTrabajadas) *
        (data.precioPorHora ?? current.precioPorHora);
    }
  }
  const employee = await prisma.employee.update({
    where: { id: Number(req.params.id) },
    data,
  });
  res.json(employee);
});

router.delete("/:id", async (req: Request, res: Response) => {
  await prisma.employee.delete({ where: { id: Number(req.params.id) } });
  res.status(204).send();
});

export default router;
