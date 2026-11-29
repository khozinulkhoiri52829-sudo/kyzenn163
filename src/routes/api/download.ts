import { createFileRoute } from "@tanstack/react-router";

const ALLOWED = /(^|\.)(tikwm\.com|tiktokcdn\.com|tiktokcdn-us\.com|tiktok\.com|ssstik\.io|tikcdn\.io|byteoversea\.com|ibytedtos\.com|muscdn\.com|tiktokv\.com)$/i;

export const Route = createFileRoute("/api/download")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const params = new URL(request.url).searchParams;
        const target = params.get("url") ?? "";
        const name = (params.get("name") ?? "kyzenn-tiktok.mp4").replace(/[^\w.\-]/g, "_");
        let u: URL;
        try {
          u = new URL(target);
        } catch {
          return new Response("Bad url", { status: 400 });
        }
        if (u.protocol !== "https:" || !ALLOWED.test(u.hostname)) {
          return new Response("Host not allowed", { status: 400 });
        }
        const upstream = await fetch(u.toString(), {
          headers: { "user-agent": "Mozilla/5.0", referer: "https://www.tiktok.com/" },
        });
        if (!upstream.ok || !upstream.body) return new Response("Upstream failed", { status: 502 });
        return new Response(upstream.body, {
          headers: {
            "content-type": upstream.headers.get("content-type") ?? "application/octet-stream",
            "content-disposition": `attachment; filename="${name}"`,
            "cache-control": "no-store",
          },
        });
      },
    },
  },
});
