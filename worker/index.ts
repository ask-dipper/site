// askdipper.com's one piece of server code. Cloudflare serves the page from dist/ and sends only
// /api/ here (wrangler.jsonc). It keeps what people send with the "Get in touch" form in D1, and
// nothing else about them: no IP address and no browser details. Each morning it deletes entries
// older than 12 months.
import { FIELD_LIMITS, TRAP_FIELD } from "../src/interest-fields.ts";

const FORM_PATH = "/api/interest";

/** The most a form's body can take: every field at its limit, with room for the encoding. */
const MAX_BODY = 16_384;

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/u;

/**
 * Control characters, and the ones that flip the direction of text, which could garble the
 * terminal that later lists what people sent. Line breaks stay.
 */
const UNSAFE = /[\u0000-\u0009\u000B-\u001F\u007F-\u009F\u200E\u200F\u202A-\u202E\u2066-\u2069]/gu;

/** The privacy page promises entries are deleted 12 months after they were sent. */
const FORGET_OLD = `DELETE FROM interest
  WHERE sent_at < strftime('%Y-%m-%dT%H:%M:%SZ', 'now', '-12 months')`;

const HEADERS = { "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff" } as const;

/** A send the Worker turns down, with the status and the words the person sees. */
class Refusal extends Error {
  readonly status: number;
  constructor(status: number, message: string, options?: ErrorOptions) {
    super(message, options);
    this.status = status;
  }
}

interface Sent {
  readonly email: string;
  readonly brand: string;
  readonly note: string;
}

/** The page's own script asks for JSON. A browser posting the form itself gets a page. */
function wantsJson(request: Request): boolean {
  return (request.headers.get("Accept") ?? "").includes("application/json");
}

function reply(request: Request, status: number, message: string): Response {
  if (wantsJson(request)) {
    return Response.json({ message }, { status, headers: HEADERS });
  }
  return new Response(message, {
    status,
    headers: { ...HEADERS, "Content-Type": "text/plain; charset=utf-8" },
  });
}

function thanked(request: Request, url: URL): Response {
  if (wantsJson(request)) {
    return Response.json({ message: "Thanks." }, { headers: HEADERS });
  }
  return new Response(null, {
    status: 303,
    headers: { ...HEADERS, Location: new URL("/thanks", url).href },
  });
}

/**
 * Browsers say which site a request comes from. Turning down other sites keeps a page elsewhere
 * from sending the form through its visitors' browsers.
 */
function fromThisSite(request: Request): boolean {
  const site = request.headers.get("Sec-Fetch-Site");
  return site === null || site === "same-origin";
}

async function readForm(request: Request): Promise<FormData> {
  const length = Number(request.headers.get("Content-Length"));
  if (!Number.isInteger(length) || length <= 0) {
    throw new Refusal(411, "Send the form with its length.");
  }
  if (length > MAX_BODY) {
    throw new Refusal(413, "That’s more than the form takes.");
  }
  try {
    return await request.formData();
  } catch (error) {
    throw new Refusal(400, "Send the form’s fields.", { cause: error });
  }
}

function field(form: FormData, name: keyof typeof FIELD_LIMITS): string {
  const value = form.get(name);
  const text = typeof value === "string" ? value.replace(UNSAFE, "").trim() : "";
  if (text.length > FIELD_LIMITS[name]) {
    throw new Refusal(400, `The ${name} is too long.`);
  }
  return text;
}

function parse(form: FormData): Sent {
  const email = field(form, "email");
  if (!EMAIL.test(email)) {
    throw new Refusal(400, "Check the email address and send it again.");
  }
  return { email, brand: field(form, "brand"), note: field(form, "note") };
}

async function receive(request: Request, env: Env, url: URL): Promise<Response> {
  if (request.method !== "POST") {
    const response = reply(request, 405, "Send the form with POST.");
    response.headers.set("Allow", "POST");
    return response;
  }
  if (!fromThisSite(request)) {
    throw new Refusal(403, "Send the form from askdipper.com.");
  }
  const { success } = await env.SENDS.limit({
    key: request.headers.get("CF-Connecting-IP") ?? "unknown",
  });
  if (!success) {
    throw new Refusal(429, "That’s a lot of tries. Wait a minute and send it again.");
  }
  const form = await readForm(request);
  // A bot that filled the hidden field is thanked like a person, so it has nothing to learn.
  if (form.get(TRAP_FIELD)) {
    return thanked(request, url);
  }
  const sent = parse(form);
  await env.DB.prepare("INSERT INTO interest (email, brand, note) VALUES (?1, ?2, ?3)")
    .bind(sent.email, sent.brand, sent.note)
    .run();
  return thanked(request, url);
}

export default {
  async fetch(request, env): Promise<Response> {
    const url = new URL(request.url);
    if (url.pathname !== FORM_PATH) {
      return reply(request, 404, "Not found.");
    }
    try {
      return await receive(request, env, url);
    } catch (error) {
      if (error instanceof Refusal) {
        return reply(request, error.status, error.message);
      }
      throw error;
    }
  },

  async scheduled(_controller, env): Promise<void> {
    await env.DB.prepare(FORGET_OLD).run();
  },
} satisfies ExportedHandler<Env>;
