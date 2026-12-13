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

You're getting this because you joined the waitlist at ${site}.
Don't want these emails? Unsubscribe: ${unsubscribe}
`;
}

function welcomeHtml(unsubscribe: string, canReply: boolean): string {
  const font = "-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif";
  const mono = "ui-monospace,SFMono-Regular,Menlo,Consolas,monospace";
  const link = (href: string, text: string) =>
    `<a href="${href}" style="color:#e40c1c;text-decoration:none;font-weight:600">${text}</a>`;
  // Email apps don't show SVG, so the logo is a PNG the site serves (apps/web/public/email).
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="color-scheme" content="light">
<meta name="supported-color-schemes" content="light">
<title>You're on the spidder list</title>
</head>
<body style="margin:0;padding:0;background:#f4f4f5;-webkit-text-size-adjust:100%">
<div style="display:none;max-height:0;overflow:hidden;opacity:0">Thanks for joining. One email per release, and you can try spidder today.</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#f4f4f5">
<tr><td align="center" style="padding:32px 16px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:560px;background:#ffffff;border-radius:14px;overflow:hidden;border:1px solid #e4e4e7">
<tr><td style="background:#0b0b0d;padding:28px 32px;border-bottom:3px solid #e40c1c">
<a href="${site}" style="text-decoration:none"><img src="${site}/email/spidder-logo.png" width="176" height="48" alt="spidder" style="display:block;border:0;color:#f4f4f5;font:700 22px ${font}"></a>
</td></tr>
<tr><td style="padding:36px 32px 8px;font-family:${font};color:#18181b">
<h1 style="margin:0 0 16px;font-size:26px;line-height:1.25;font-weight:700;letter-spacing:-0.5px">You're on the list.</h1>
<p style="margin:0 0 16px;font-size:16px;line-height:1.6;color:#3f3f46">Thanks for signing up. You'll get an email when a new version of spidder ships: what changed, and how to upgrade. Nothing else.</p>
<p style="margin:0 0 12px;font-size:16px;line-height:1.6;color:#3f3f46">spidder is on PyPI already, so you can try it today:</p>
</td></tr>
<tr><td style="padding:0 32px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>
<td style="background:#0b0b0d;border-radius:10px;padding:14px 18px;font-family:${mono};font-size:15px;color:#f4f4f5"><span style="color:#e40c1c">$</span>&nbsp;pip install spidder</td>
</tr></table>
</td></tr>
<tr><td style="padding:28px 32px 8px">
<table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr>
<td style="background:#e40c1c;border-radius:10px"><a href="${site}/docs/learn" style="display:inline-block;padding:13px 24px;font-family:${font};font-size:15px;font-weight:600;color:#ffffff;text-decoration:none">Start learning &rarr;</a></td>
</tr></table>
<p style="margin:10px 0 0;font-family:${font};font-size:13px;color:#71717a">Learn spidder one chapter at a time.</p>
</td></tr>
<tr><td style="padding:24px 32px 0">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border-top:1px solid #e4e4e7"><tr>
<td style="padding-top:20px;font-family:${font};font-size:15px;line-height:1.6;color:#3f3f46">${link(`${site}/components`, "Components")}&nbsp;&nbsp;&middot;&nbsp;&nbsp;${link(`${site}/examples`, "Examples")}&nbsp;&nbsp;&middot;&nbsp;&nbsp;${link(discord, "Discord")}</td>
</tr></table>
</td></tr>
<tr><td style="padding:20px 32px 36px;font-family:${font};font-size:15px;line-height:1.6;color:#3f3f46">
${canReply ? `<p style="margin:0 0 16px">Questions or ideas? Reply to this email.</p>` : ""}<p style="margin:0">The spidder team</p>
</td></tr>
</table>
<p style="margin:20px 0 0;font-family:${font};font-size:12px;line-height:1.6;color:#71717a">You're getting this because you joined the waitlist at <a href="${site}" style="color:#71717a">${site.replace(/^https?:\/\//, "")}</a>.<br>Don't want these emails? <a href="${unsubscribe}" style="color:#71717a">Unsubscribe</a>.</p>
</td></tr>
</table>
</body></html>`;
}
