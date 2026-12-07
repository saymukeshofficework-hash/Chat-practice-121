const base = Deno.env.get("SUPABASE_URL")!;
const publicKey = Deno.env.get("SUPABASE_ANON_KEY")!;
const serverKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const privateHeaders = { apikey: serverKey, Authorization: `Bearer ${serverKey}` };
const cors = {
  "Access-Control-Allow-Origin": "https://shiksha.buzz",
  "Access-Control-Allow-Headers": "authorization, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Cache-Control": "private, no-store, max-age=0",
  "X-Content-Type-Options": "nosniff",
  "Vary": "Origin",
};
const json = (value: unknown, status = 200) => Response.json(value, { status, headers: cors });

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: cors });
  if (req.method !== "POST") return json({ error: "method" }, 405);
  try {
    const authorization = req.headers.get("Authorization") ?? "";
    if (!/^Bearer [A-Za-z0-9._-]{20,4096}$/.test(authorization)) return json({ error: "sign_in" }, 401);
    const userResult = await fetch(`${base}/auth/v1/user`, { headers: { apikey: publicKey, Authorization: authorization } });
    if (userResult.status === 401 || userResult.status === 403 || userResult.status === 400) return json({ error: "sign_in" }, 401);
    if (!userResult.ok) return json({ error: "temporarily_unavailable" }, 503);
    const user = await userResult.json();
    if (!user || user.is_anonymous || !/^[0-9a-f-]{36}$/i.test(String(user.id ?? ""))) return json({ error: "sign_in" }, 401);
    const query = new URLSearchParams({ select:"expires_at", user_id:`eq.${user.id}`, revoked_at:"is.null", expires_at:`gt.${new Date().toISOString()}`, limit:"1" });
    const passResult = await fetch(`${base}/rest/v1/bridge_contact_passes?${query}`, { headers: privateHeaders });
    if (!passResult.ok) return json({ error: "temporarily_unavailable" }, 503);
    const [pass] = await passResult.json();
    if (!pass || Date.parse(pass.expires_at) <= Date.now()) return json({ error: "no_active_pass" }, 403);

    const body = await req.json().catch(() => null);
    if (body?.action === "status") return json({ expiresAt: pass.expires_at });
    const id = body?.id;
    if (body?.action === "page") {
      const page=body?.page;
      if (!Number.isInteger(id)||id<0||id>40||!Number.isInteger(page)||page<1||page>(id===0?2:30)) {
        return json({error:"invalid_request"},400);
      }
      const filePath=`${String(id).padStart(2,"0")}/${String(page).padStart(2,"0")}.webp`;
      const target=await fetch(`${base}/storage/v1/object/authenticated/bridge-contact-pages/${filePath}`,{headers:privateHeaders});
      if(target.status===404)return json({error:"page_not_found"},404);
      if(!target.ok||!target.body)return json({error:"temporarily_unavailable"},503);
      return new Response(target.body,{headers:{...cors,"Content-Type":"image/webp","Content-Disposition":"inline"}});
    }
    // Old clients cannot retrieve original PDFs. An on-site reader is required.
    if(body?.action==="pdf"||body?.action==="index")return json({error:"read_only"},403);
    return json({error:"invalid_request"},400);
  } catch {
    return json({ error: "temporarily_unavailable" }, 503);
  }
});
