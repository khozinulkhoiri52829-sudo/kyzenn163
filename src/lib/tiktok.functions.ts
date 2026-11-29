import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { resolveTikTok } from "./tiktok.server";

export const fetchTikTok = createServerFn({ method: "POST" })
  .inputValidator((d) =>
    z
      .object({
        url: z
          .string()
          .trim()
          .url()
          .refine((u) => /tiktok\.com/i.test(u), "Link harus dari TikTok"),
      })
      .parse(d),
  )
  .handler(async ({ data }) => resolveTikTok(data.url));
