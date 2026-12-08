import { afterEach, describe, expect, it, vi } from "vitest";
import server from "@/server";

afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

describe("invitation pages without local backend secrets", () => {
  it.each([
    ["localhost", "http://localhost:8080"],
    ["Vercel", "https://example.vercel.app"],
  ])("keeps the invitation on %s without redirecting", async (_, origin) => {
    vi.stubEnv("SUPABASE_SERVICE_ROLE_KEY", "");
    const upstream = vi.fn().mockResolvedValue(new Response("Invitation page", {
      headers: { "content-type": "text/html" },
    }));
    vi.stubGlobal("fetch", upstream);

    const response = await server.fetch(new Request(`${origin}/t/9kgw5b`), {}, {});

    expect(response.status).toBe(200);
    expect(response.headers.get("location")).toBeNull();
    expect(await response.text()).toBe("Invitation page");
    expect(upstream).toHaveBeenCalledWith(
      "https://zarhal-studio.lovable.app/t/9kgw5b", expect.any(Object),
    );
  });

  it("keeps the private replies page on localhost too", async () => {
    vi.stubEnv("SUPABASE_SERVICE_ROLE_KEY", "");
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response("Replies page")));
    const response = await server.fetch(
      new Request("http://localhost:8080/javoblar/abcdefgh23"), {}, {},
    );
    expect(response.status).toBe(200);
    expect(response.headers.get("location")).toBeNull();
    expect(await response.text()).toBe("Replies page");
  });
});