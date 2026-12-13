import { createHash, createHmac, timingSafeEqual } from "node:crypto";

/**
 * Email for the waitlist, through Resend (https://resend.com/docs/api-reference).
 *
 * Someone who joins is added to Resend's contacts, so release emails can go
 * out as a Broadcast (whose own unsubscribe link Resend handles), and gets a
 * welcome email, which carries our unsubscribe link. Without RESEND_API_KEY
 * none of this runs: joining still works, and nothing is sent.
 */

const api = (process.env.RESEND_API_URL ?? "https://api.resend.com").replace(/\/$/, "");
const site = (process.env.SITE_ORIGIN ?? "http://localhost:3000").replace(/\/$/, "");
const discord = "https://discord.gg/Gth6aVUfzR";

export function emailEnabled(): boolean {
  return Boolean(process.env.RESEND_API_KEY);
}

async function resend(method: string, path: string, body?: unknown, idempotencyKey?: string): Promise<Response> {
  const response = await fetch(`${api}${path}`, {
    method,
    headers: {
      authorization: `Bearer ${process.env.RESEND_API_KEY}`,
      "content-type": "application/json",
      ...(idempotencyKey ? { "idempotency-key": idempotencyKey } : {}),
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  return response;
}

async function check(response: Response, what: string): Promise<void> {
  if (!response.ok) throw new Error(`Resend ${what}: ${response.status} ${(await response.text()).slice(0, 300)}`);
}

/** The token in an unsubscribe link: proof the link was made for this email, by us. */
function unsubscribeToken(email: string): string {
  const secret = process.env.UNSUBSCRIBE_SECRET;
  if (!secret) throw new Error("UNSUBSCRIBE_SECRET is not set");
  return createHmac("sha256", secret).update(email).digest("base64url");
}

export function unsubscribeLink(email: string): string {
  return `${site}/api/waitlist/unsubscribe?email=${encodeURIComponent(email)}&token=${unsubscribeToken(email)}`;
}

export function validUnsubscribe(email: string, token: string): boolean {
  if (!process.env.UNSUBSCRIBE_SECRET) return false;
  const expected = Buffer.from(unsubscribeToken(email));
  const given = Buffer.from(token);
  return expected.length === given.length && timingSafeEqual(expected, given);
}

/** Add `email` to Resend's contacts, subscribed. Someone who left and comes back is subscribed again. */
async function addContact(email: string): Promise<void> {
  const segment = process.env.RESEND_SEGMENT_ID;
  const created = await resend("POST", "/contacts", {
    email,
    unsubscribed: false,
    ...(segment ? { segments: [{ id: segment }] } : {}),
  });
  if (created.ok) return;
  // Most likely the contact is there already, from an earlier sign-up: subscribe it again.
  const updated = await resend("PATCH", `/contacts/${encodeURIComponent(email)}`, { unsubscribed: false });
  if (!updated.ok) await check(created, "adding a contact");
}

/** Mark `email` unsubscribed at Resend, so no Broadcast reaches it. */
export async function unsubscribeContact(email: string): Promise<void> {
  const response = await resend("PATCH", `/contacts/${encodeURIComponent(email)}`, { unsubscribed: true });
  if (response.status !== 404) await check(response, "unsubscribing a contact");
}

async function sendWelcome(email: string): Promise<void> {
  const unsubscribe = unsubscribeLink(email);
  const replyTo = process.env.EMAIL_REPLY_TO;
  const response = await resend(
    "POST",
    "/emails",
    {
      from: process.env.EMAIL_FROM ?? "spidder <updates@spidder.in>",
      to: [email],
      ...(replyTo ? { reply_to: replyTo } : {}),
      subject: "You're on the spidder list",
      text: welcomeText(unsubscribe, Boolean(replyTo)),
      html: welcomeHtml(unsubscribe, Boolean(replyTo)),
      headers: {
        "List-Unsubscribe": `<${unsubscribe}>`,
        "List-Unsubscribe-Post": "List-Unsubscribe=One-Click",
      },
    },
    // One welcome per address, even if a retry asks twice within Resend's 24 hours.
    `welcome-${createHash("sha256").update(email).digest("hex")}`,
  );
  await check(response, "sending the welcome email");
}

/** After a new sign-up: add the contact, then welcome them. Never throws; a failure is logged. */
export async function onJoined(email: string): Promise<void> {
  if (!emailEnabled()) return;
  try {
    await addContact(email);
    await sendWelcome(email);
  } catch (error) {
    console.error("waitlist email:", error instanceof Error ? error.message : error);
  }
}

function welcomeText(unsubscribe: string, canReply: boolean): string {
  return `Hi,

Thanks for signing up. You'll get an email when a new version of spidder ships: what changed, and how to upgrade. Nothing else.

spidder is on PyPI already, so you can try it today:

    pip install spidder

Learn it, one chapter at a time: ${site}/docs/learn
The components: ${site}/components
Examples: ${site}/examples
Discord: ${discord}
${canReply ? "\nQuestions or ideas? Reply to this email.\n" : ""}
The spidder team

Don't want these emails? Unsubscribe: ${unsubscribe}
`;
}

function welcomeHtml(unsubscribe: string, canReply: boolean): string {
  const link = (href: string, text: string) => `<a href="${href}" style="color:#e40c1c">${text}</a>`;
  return `<!doctype html>
<html><body style="margin:0;padding:24px;background:#ffffff;font-family:-apple-system,Segoe UI,Roboto,sans-serif;color:#18181b;line-height:1.6">
<div style="max-width:520px;margin:0 auto">
<p>Hi,</p>
<p>Thanks for signing up. You'll get an email when a new version of spidder ships: what changed, and how to upgrade. Nothing else.</p>
<p>spidder is on PyPI already, so you can try it today:</p>
<pre style="background:#f4f4f5;border-radius:8px;padding:12px 14px;font-size:14px">pip install spidder</pre>
<ul style="padding-left:20px">
<li>${link(`${site}/docs/learn`, "Learn it")}, one chapter at a time</li>
<li>${link(`${site}/components`, "The components")}</li>
<li>${link(`${site}/examples`, "Examples")}</li>
<li>${link(discord, "Discord")}</li>
</ul>
${canReply ? "<p>Questions or ideas? Reply to this email.</p>" : ""}
<p>The spidder team</p>
<p style="margin-top:32px;font-size:12px;color:#71717a">Don't want these emails? ${link(unsubscribe, "Unsubscribe")}.</p>
</div>
</body></html>`;
}
