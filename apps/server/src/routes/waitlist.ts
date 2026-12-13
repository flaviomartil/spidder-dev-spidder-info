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
  // One INSERT ... ON CONFLICT DO NOTHING, so two requests for the same new
  // email at once (a double click, a retry) can't both try to insert it: one
  // adds it, the other adds nothing. Looking it up first and then inserting
  // left a gap between the two, and the loser of the race got a 500.
  const { count } = await prisma.waitlistEntry.createMany({ data: [{ email, role }], skipDuplicates: true });
  // ok either way, so the endpoint can't be used to check who signed up.
  res.status(count === 1 ? 201 : 200).json({ ok: true });
});
