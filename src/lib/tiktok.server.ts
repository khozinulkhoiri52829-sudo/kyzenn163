export type VideoOption = { label: string; quality: string; url: string; kind: "video" | "audio"; size?: number };
export type TikTokResult = {
  title: string;
  author: string;
  cover: string;
  source: "SSSTikTok" | "TikWM";
  options: VideoOption[];
};

const UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36";

async function viaSsstik(url: string): Promise<TikTokResult | null> {
  const home = await fetch("https://ssstik.io/en", { headers: { "user-agent": UA } });
  const html = await home.text();
  const tt = html.match(/s_tt\s*=\s*'([^']+)'/)?.[1] ?? html.match(/tt:\s*'([^']+)'/)?.[1];
  if (!tt) return null;
  const res = await fetch("https://ssstik.io/abc?url=dl", {
    method: "POST",
    headers: {
      "user-agent": UA,
      "content-type": "application/x-www-form-urlencoded",
      "hx-request": "true",
      origin: "https://ssstik.io",
      referer: "https://ssstik.io/en",
    },
    body: new URLSearchParams({ id: url, locale: "en", tt }).toString(),
  });
  const body = await res.text();
  const nowm = body.match(/href="([^"]+)"[^>]*class="[^"]*without_watermark(?!_hd)[^"]*"/)?.[1];
  if (!nowm) return null;
  const music = body.match(/href="([^"]+)"[^>]*class="[^"]*music[^"]*"/)?.[1];
  const title = body.match(/<p class="maintext">([^<]*)<\/p>/)?.[1] ?? "TikTok Video";
  const author = body.match(/<h2>([^<]*)<\/h2>/)?.[1] ?? "";
  const cover = body.match(/<img[^>]+class="result_author"[^>]+src="([^"]+)"/)?.[1] ?? "";
  const options: VideoOption[] = [
    { label: "Tanpa Watermark", quality: "SD", url: nowm, kind: "video" },
  ];
  if (music) options.push({ label: "Audio MP3", quality: "MP3", url: music, kind: "audio" });
  return { title: title.trim(), author: author.trim(), cover, source: "SSSTikTok", options };
}

async function viaTikwm(url: string): Promise<TikTokResult | null> {
  const res = await fetch("https://www.tikwm.com/api/", {
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded", "user-agent": UA },
    body: new URLSearchParams({ url, hd: "1" }).toString(),
  });
  if (!res.ok) return null;
  const j = (await res.json()) as {
    code: number;
    data?: Record<string, unknown> & { author?: { nickname?: string; unique_id?: string } };
  };
  const d = j.data;
  if (j.code !== 0 || !d) return null;
  const abs = (v: unknown) => {
    const s = typeof v === "string" ? v : "";
    if (!s) return "";
    return s.startsWith("http") ? s : `https://www.tikwm.com${s}`;
  };
  const options: VideoOption[] = [];
  const hd = abs(d["hdplay"]);
  const sd = abs(d["play"]);
  const wm = abs(d["wmplay"]);
  const mp3 = abs(d["music"]);
  const num = (v: unknown) => (typeof v === "number" && v > 0 ? { size: v } : {});
  if (hd) options.push({ label: "Tanpa Watermark", quality: "HD 1080p", url: hd, kind: "video", ...num(d["hd_size"]) });
  if (sd) options.push({ label: "Tanpa Watermark", quality: "SD 720p", url: sd, kind: "video", ...num(d["size"]) });
  if (wm) options.push({ label: "Dengan Watermark", quality: "Original", url: wm, kind: "video", ...num(d["wm_size"]) });
  if (mp3) options.push({ label: "Audio MP3", quality: "MP3", url: mp3, kind: "audio" });
  if (!options.length) return null;
  return {
    title: String(d["title"] ?? "TikTok Video") || "TikTok Video",
    author: d.author?.unique_id ? `@${d.author.unique_id}` : "",
    cover: abs(d["cover"]),
    source: "TikWM",
    options,
  };
}

export async function resolveTikTok(url: string): Promise<TikTokResult> {
  // TikWM gives multiple resolutions (HD/SD); SSSTikTok is the fallback.
  for (const fn of [viaTikwm, viaSsstik]) {
    try {
      const r = await fn(url);
      if (r) return r;
    } catch (e) {
      console.error("tiktok provider failed", e);
    }
  }
  throw new Error("Video tidak ditemukan. Pastikan link TikTok benar dan videonya publik.");
}
