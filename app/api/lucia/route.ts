import { cookies } from "next/headers";
import { z } from "zod";
import { sameOrigin } from "@/lib/auth";
import {
  create,
  transact,
  session,
  view,
  order,
  checkout,
  voiceResult,
} from "@/experiences/lucia/store";
import { configured, start, close } from "@/experiences/lucia/provider";
export const runtime = "nodejs";
const json = (v: unknown, status = 200) =>
  Response.json(v, { status, headers: { "Cache-Control": "no-store" } });
export async function GET() {
  const id = (await cookies()).get("lucia_session")?.value;
  let state = null;
  try {
    if (id) state = transact((db) => view(session(db, id)));
  } catch {}
  return json({ session: state, voice: configured() });
}
export async function POST(req: Request) {
  try {
    if (!sameOrigin(req)) return json({ error: "Origin not allowed" }, 403);
    const raw = await req.text();
    if (raw.length > 16000) return json({ error: "Request too large" }, 413);
    const body = JSON.parse(raw);
    const jar = await cookies();
    const id = jar.get("lucia_session")?.value;
    const opts = {
      httpOnly: true,
      sameSite: "strict" as const,
      secure: new URL(req.url).protocol === "https:",
      path: "/api/lucia",
      maxAge: 1800,
    };
    if (body.action === "session") {
      if (id) await close(id);
      const s = create(z.enum(["en", "es"]).parse(body.language || "en"));
      jar.set("lucia_session", s.id, opts);
      return json(view(s));
    }
    if (body.action === "end" || body.action === "avatar-end") {
      if (id)
        await close(
          id,
          z.string().max(100).optional().parse(body.conversationId),
        );
      if (body.action === "end")
        jar.set("lucia_session", "", { ...opts, maxAge: 0 });
      return json({ ok: true });
    }
    if (!id) return json({ error: "Start a session first" }, 401);
    transact((db) => session(db, id));
    if (body.action === "avatar") return json(await start(id));
    if (body.action === "tool") {
      if (body.name !== "restaurantOrder")
        return json({ error: "Unknown restaurant tool" }, 400);
      return json(voiceResult(order(id, body.args)));
    }
    if (body.action === "order") return json(order(id, body.args));
    if (body.action === "checkout")
      return json(checkout(id, z.number().int().parse(body.revision)));
    if (body.action === "language")
      return json(
        transact((db) => {
          session(db, id).language = z.enum(["en", "es"]).parse(body.language);
          return { ok: true };
        }),
      );
    if (["response-observed", "avatar-status"].includes(body.action))
      return json({ ok: true });
    return json({ error: "Unknown action" }, 400);
  } catch (e) {
    return json(
      {
        error:
          e instanceof z.ZodError
            ? "Please check your order options / Revisá las opciones del pedido"
            : e instanceof Error
              ? e.message
              : "Unable to update order",
      },
      400,
    );
  }
}
