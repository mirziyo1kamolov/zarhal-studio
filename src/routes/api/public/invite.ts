import { createFileRoute } from "@tanstack/react-router";

const alphabet = "abcdefghjkmnpqrstuvwxyz23456789";
function code(n: number) {
  const bytes = crypto.getRandomValues(new Uint8Array(n));
  return Array.from(bytes, (b) => alphabet[b % alphabet.length]).join("");
}

// Saves an invitation without sign-in. A plain address (not a server function) so copies of
// the site running elsewhere can forward it to the published site and it still works.
export const Route = createFileRoute("/api/public/invite")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const text = await request.text();
        if (!text || text.length > 20000) return Response.json({ error: "Ma’lumot juda katta" }, { status: 413 });
        let data: unknown;
        try {
          data = (JSON.parse(text) as { data?: unknown }).data;
        } catch {
          return Response.json({ error: "Noto‘g‘ri ma’lumot" }, { status: 400 });
        }
        if (!data || typeof data !== "object" || Array.isArray(data))
          return Response.json({ error: "Noto‘g‘ri ma’lumot" }, { status: 400 });
        const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
        for (let i = 0; i < 5; i++) {
          const id = code(6);
          const ownerCode = code(10);
          const { error } = await supabaseAdmin.from("invites").insert({ id, owner_code: ownerCode, data: data as never });
          if (!error) return Response.json({ id, ownerCode });
          if (!error.message.includes("duplicate")) return Response.json({ error: error.message }, { status: 500 });
        }
        return Response.json({ error: "Qaytadan urinib ko‘ring" }, { status: 500 });
      },
    },
  },
});
