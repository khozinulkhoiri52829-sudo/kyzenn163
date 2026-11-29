import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useMutation } from "@tanstack/react-query";
import { useEffect, useRef, useState } from "react";
import { Download, Loader2, Music, Video, Zap, ShieldCheck, Sparkles } from "lucide-react";
import { fetchTikTok } from "@/lib/tiktok.functions";
import logo from "@/assets/kyzenn_logo.png.asset.json";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Kyzenn.dev — Download TikTok Tanpa Watermark" },
      { name: "description", content: "Download video TikTok tanpa watermark, pilih resolusi HD atau SD, gratis dan cepat." },
      { property: "og:title", content: "Kyzenn.dev — Download TikTok Tanpa Watermark" },
      { property: "og:description", content: "Download video TikTok tanpa watermark, pilih resolusi HD atau SD." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  const [url, setUrl] = useState("");
  const fetchFn = useServerFn(fetchTikTok);
  const m = useMutation({ mutationFn: (u: string) => fetchFn({ data: { url: u } }) });
  const r = m.data;
  const resultRef = useRef<HTMLElement>(null);
  useEffect(() => {
    if (!r) return;
    const go = () => {
      const el = resultRef.current;
      if (!el) return;
      const top = el.getBoundingClientRect().top + window.scrollY - 80;
      window.scrollTo({ top, behavior: "smooth" });
    };
    const t1 = setTimeout(go, 50);
    const t2 = setTimeout(go, 600);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, [r]);
  const fmt = (b?: number) => (b ? `${(b / 1024 / 1024).toFixed(1)} MB` : "");

  const dl = (link: string, ext: string, q: string) =>
    `/api/download?url=${encodeURIComponent(link)}&name=${encodeURIComponent(`kyzenn-${q.replace(/\s+/g, "")}.${ext}`)}`;

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="sticky top-0 z-10 border-b border-border bg-background/80 backdrop-blur">
        <div className="mx-auto flex max-w-5xl items-center gap-3 px-5 py-4">
          <img src={logo.url} alt="Kyzenn.dev logo" className="h-10 w-10 shrink-0 rounded-md object-cover shadow-glow" />
          <div className="min-w-0">
            <h1 className="truncate font-display text-xl font-bold tracking-tight">
              Kyzenn<span className="text-primary">.dev</span>
            </h1>
            <p className="truncate text-xs text-muted-foreground">
              @ShenX!
            </p>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-5 py-16">
        <section className="text-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-primary/40 px-3 py-1 text-xs text-primary">
            <Sparkles className="h-3.5 w-3.5" /> No Watermark • HD • MP3
          </span>
          <h2 className="mt-6 font-display text-4xl font-black leading-tight sm:text-6xl">
            Download TikTok <span className="text-primary text-glow">Tanpa Watermark</span>
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-muted-foreground">
            Tempel link video TikTok, pilih resolusi, lalu unduh. Semudah itu.
          </p>
        </section>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (url.trim()) m.mutate(url.trim());
          }}
          className="mt-10 flex flex-col gap-3 rounded-xl border border-border bg-card p-3 shadow-glow sm:flex-row"
        >
          <input
            aria-label="Link TikTok"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="https://www.tiktok.com/@user/video/..."
            className="min-w-0 flex-1 rounded-lg bg-input px-4 py-3 text-sm outline-hidden placeholder:text-muted-foreground focus:ring-2 focus:ring-ring"
          />
          <button
            type="submit"
            disabled={m.isPending}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-primary px-6 py-3 font-semibold text-primary-foreground transition hover:brightness-110 disabled:opacity-60"
          >
            {m.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />}
            {m.isPending ? "Memproses..." : "Proses"}
          </button>
        </form>

        {m.error && (
          <p className="mt-4 rounded-lg border border-primary/50 bg-primary/10 px-4 py-3 text-sm text-primary">
            {m.error instanceof Error && !m.error.message.startsWith("[")
              ? m.error.message
              : "Link tidak valid. Pastikan itu link video TikTok."}
          </p>
        )}

        {r && (
          <section ref={resultRef} className="mt-8 scroll-mt-24 grid gap-6 rounded-xl border border-border bg-card p-5 sm:grid-cols-[240px_minmax(0,1fr)]">
            {(() => {
              const v = r.options.find((o) => o.kind === "video" && o.quality.startsWith("SD")) ?? r.options.find((o) => o.kind === "video");
              return v ? (
                <video
                  key={v.url}
                  src={dl(v.url, "mp4", "preview")}
                  poster={r.cover || undefined}
                  controls
                  playsInline
                  preload="metadata"
                  aria-label="Preview video"
                  className="aspect-[9/16] w-full rounded-lg bg-muted object-contain"
                />
              ) : (
                <div className="aspect-[9/16] w-full rounded-lg bg-muted" />
              );
            })()}
            <div className="min-w-0">
              <p className="text-sm text-primary">{r.author}</p>
              <h3 className="mt-1 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Deskripsi video</h3>
              <p className="mt-1 whitespace-pre-line break-words text-sm">{r.title}</p>
              <div className="mt-5 grid gap-2">
                {r.options.map((o) => (
                  <a
                    key={o.url}
                    href={dl(o.url, o.kind === "audio" ? "mp3" : "mp4", o.quality)}
                    className="group grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 rounded-lg border border-border bg-secondary px-4 py-3 transition hover:border-primary hover:shadow-glow"
                  >
                    {o.kind === "audio" ? <Music className="h-4 w-4 text-primary" /> : <Video className="h-4 w-4 text-primary" />}
                    <span className="min-w-0 truncate text-sm">
                      {o.label} <span className="text-muted-foreground">· {o.quality}</span>
                      {o.size ? <span className="ml-2 rounded bg-primary/15 px-1.5 py-0.5 text-xs text-primary">{fmt(o.size)}</span> : null}
                    </span>
                    <Download className="h-4 w-4 text-muted-foreground group-hover:text-primary" />
                  </a>
                ))}
              </div>
            </div>
          </section>
        )}

        <section className="mt-16 grid gap-4 sm:grid-cols-3">
          {[
            { i: ShieldCheck, t: "Tanpa Watermark", d: "Video bersih tanpa logo TikTok." },
            { i: Video, t: "Pilih Resolusi", d: "HD 1080p, SD 720p, atau MP3." },
            { i: Zap, t: "Super Cepat", d: "Tanpa daftar, tanpa ribet." },
          ].map(({ i: Icon, t, d }) => (
            <div key={t} className="rounded-xl border border-border bg-card p-5">
              <Icon className="h-5 w-5 text-primary" />
              <h4 className="mt-3 font-semibold">{t}</h4>
              <p className="mt-1 text-sm text-muted-foreground">{d}</p>
            </div>
          ))}
        </section>
      </main>
      <footer className="border-t border-border py-6 text-center text-xs text-muted-foreground">
        © Kyzenn.dev — tidak berafiliasi dengan TikTok.
      </footer>
    </div>
  );
}
