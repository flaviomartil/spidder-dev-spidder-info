import { Router } from "express";
import { z } from "zod";
import { prisma } from "../db.js";
import { emailEnabled, onJoined, unsubscribeContact, validUnsubscribe } from "../email.js";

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
  // The welcome email goes after the answer, so a slow or failing send never fails a sign-up.
  if (count === 1) void onJoined(email);
});

const linkSchema = z.object({ email: z.string().trim().toLowerCase(), token: z.string() });

function page(title: string, body: string): string {
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title} · spidder</title></head>
<body style="margin:0;min-height:100vh;display:grid;place-items:center;background:#050507;color:#f4f4f5;font-family:-apple-system,Segoe UI,Roboto,sans-serif">
<main style="max-width:420px;padding:24px;text-align:center;line-height:1.6"><h1 style="font-size:22px">${title}</h1>${body}
<p><a href="/" style="color:#e40c1c">spidder.in</a></p></main></body></html>`;
}

const badLink = page("That link doesn't work", "<p>It may be incomplete. Copy the whole link from the email, or reply to any email from us.</p>");

// The link in every email opens this page, which asks before unsubscribing: mail
// scanners open links on their own, and mustn't unsubscribe anyone.
waitlistRouter.get("/unsubscribe", (req, res) => {
  const link = linkSchema.safeParse(req.query);
  if (!link.success || !validUnsubscribe(link.data.email, link.data.token)) {
    res.status(400).type("html").send(badLink);
    return;
  }
  res.type("html").send(
    page(
      "Unsubscribe?",
      `<p>No more emails about spidder will go to this address.</p>
<form method="post"><button style="font:inherit;padding:10px 20px;border:0;border-radius:999px;background:#e40c1c;color:#fff;cursor:pointer">Unsubscribe</button></form>`,
    ),
  );
});

// The button above, and a mail app's own one-click unsubscribe (the List-Unsubscribe-Post header).
waitlistRouter.post("/unsubscribe", async (req, res) => {
  const link = linkSchema.safeParse(req.query);
  if (!link.success || !validUnsubscribe(link.data.email, link.data.token)) {
    res.status(400).type("html").send(badLink);
    return;
  }
  const { email } = link.data;
  // Resend first: it is what sends the release emails. If it can't be told, change nothing and say so.
  if (emailEnabled()) {
    try {
      await unsubscribeContact(email);
    } catch (error) {
      console.error("waitlist unsubscribe:", error instanceof Error ? error.message : error);
      res.status(502).type("html").send(page("Please try again", "<p>We couldn't unsubscribe you just now. Try the link again in a minute.</p>"));
      return;
    }
  }
  await prisma.waitlistEntry.deleteMany({ where: { email } });
  res.type("html").send(page("You're unsubscribed", "<p>You won't get more emails from spidder. You can join again any time on the site.</p>"));
});
