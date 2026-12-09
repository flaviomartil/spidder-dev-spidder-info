import { Router } from "express";
import { z } from "zod";
import { prisma } from "../db.js";

const ROLES = ["student", "developer", "educator", "other"] as const;

const joinSchema = z.object({
  email: z.string().trim().toLowerCase().pipe(z.email({ error: "That email address doesn't look right." })),
  role: z.enum(ROLES).optional(),
});

export const waitlistRouter = Router();

waitlistRouter.post("/", async (req, res) => {
  const parsed = joinSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message ?? "Invalid request." });
    return;
  }

  const { email, role } = parsed.data;
  const existing = await prisma.waitlistEntry.findUnique({ where: { email } });
  if (existing) {
    // Same answer either way, so the endpoint can't be used to check who signed up.
    res.status(200).json({ ok: true });
    return;
  }

  await prisma.waitlistEntry.create({ data: { email, role } });
  res.status(201).json({ ok: true });
});
