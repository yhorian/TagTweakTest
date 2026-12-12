import type { APIRoute } from 'astro';

export const POST: APIRoute = async ({ request, locals }) => {
  // The contact page's script asks for JSON; a plain form post (no JS) gets a redirect.
  const wantsJson = request.headers.get('accept')?.includes('application/json') ?? false;
  const reply = (ok: boolean, status: number) =>
    wantsJson
      ? Response.json(ok ? { ok } : { ok, error: status === 400 ? 'invalid' : 'send_failed' }, { status })
      : Response.redirect(new URL(ok ? '/contact?sent=1' : '/contact?error=1', request.url), 303);

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return reply(false, 400);
  }
  // Collapse line breaks in the name so it cannot add lines to the subject.
  const name = String(form.get('name') ?? '').replace(/\s+/g, ' ').trim();
  const email = String(form.get('email') ?? '').trim();
  const message = String(form.get('message') ?? '').trim();
  if (!name || !email.includes('@') || !message) return reply(false, 400);

  // Missing binding (local dev, misconfigured deploy) is a failed send, not a crash.
  const sender = locals.runtime?.env?.EMAIL;
  if (!sender) return reply(false, 503);

  try {
    await sender.send({
      to: 'tagtweaktest@cardiff.marketing',
      from: { email: 'no-reply@tagtweaktest.com', name: 'Tag Tweak Test' },
      replyTo: email,
      subject: `Contact form submission from ${name}`,
      text: `From: ${name} <${email}>\n\n${message}`,
    });
  } catch {
    return reply(false, 502);
  }

  return reply(true, 200);
};
