import { Router, Request, Response } from "express";
import { prisma } from "../../shared/prisma";
import { authenticate, authorize } from "../../middleware/auth.middleware";

const router = Router();
router.use(authenticate, authorize("ADMIN"));

router.get("/", async (_req: Request, res: Response) => {
  const payrolls = await prisma.payroll.findMany({
    include: { employee: { select: { id: true, name: true, position: true } } },
    orderBy: { createdAt: "desc" },
  });
  res.json(payrolls);
});

router.get("/employee/:employeeId", async (req: Request, res: Response) => {
  const payrolls = await prisma.payroll.findMany({
    where: { employeeId: Number(req.params.employeeId) },
    include: { employee: { select: { id: true, name: true } } },
    orderBy: { createdAt: "desc" },
  });
  res.json(payrolls);
});

router.post("/liquidar", async (req: Request, res: Response) => {
  const { employeeId, period, horasTrabajadas, bonus, notes } = req.body;

  const employee = await prisma.employee.findUnique({ where: { id: employeeId } });
  if (!employee) { res.status(404).json({ error: "Empleado no encontrado" }); return; }

  const precioPorHora = employee.precioPorHora;
  const sueldoCalculado = horasTrabajadas * precioPorHora;
  const deductions = sueldoCalculado * 0.13;
  const sueldoFinal = sueldoCalculado + (bonus ?? 0) - deductions;

  const payroll = await prisma.payroll.create({
    data: {
      employeeId,
      period,
      horasTrabajadas,
      precioPorHora,
      sueldoCalculado,
      bonus: bonus ?? 0,
      deductions,
      sueldoFinal,
      notes,
    },
    include: { employee: { select: { id: true, name: true, position: true } } },
  });

  await prisma.employee.update({
    where: { id: employeeId },
    data: { horasTrabajadas, precioPorHora, sueldoTotal: sueldoFinal },
  });

  res.status(201).json(payroll);
});

router.put("/:id/pagar", async (req: Request, res: Response) => {
  const payroll = await prisma.payroll.update({
    where: { id: Number(req.params.id) },
    data: { paid: true, paidAt: new Date() },
    include: { employee: { select: { id: true, name: true } } },
  });
  res.json(payroll);
});

router.put("/:id", async (req: Request, res: Response) => {
  const payroll = await prisma.payroll.update({
    where: { id: Number(req.params.id) },
    data: { paid: false, paidAt: null },
    include: { employee: { select: { id: true, name: true } } },
  });
  res.json(payroll);
});

router.delete("/:id", async (req: Request, res: Response) => {
  await prisma.payroll.delete({ where: { id: Number(req.params.id) } });
  res.status(204).send();
});

export default router;
