import { z } from "zod";

export const LinkSchema = z.object({
  url: z
    .string()
    .min(1, { error: "URL is required." })
    .trim()
    // ensure it's a valid http(s) URL
    .refine(
      (s) => {
        try {
          const u = new URL(s);
          return ["http:", "https:"].includes(u.protocol);
        } catch {
          return false;
        }
      },
      { error: "Invalid URL. Please provide a valid http(s) URL." }
    ),

  customCode: z.preprocess(
    (val) => {
      if (typeof val === "string") {
        const t = val.trim();
        return t === "" ? undefined : t;
      }
      return val;
    },
    z
      .string()
      .min(6, { error: "Be atleast 6 characters long" })
      .max(8, { error: "Maximum 8 characters allowed" })
      .regex(/^[A-Za-z0-9]*$/, {
        error: "Only alphanumeric characters (A-Z,a-z,0-9) are allowed",
      })
      .optional()
  ),

  title: z
    .string()
    .min(1, { error: "Title is required." })
    .max(100, { error: "Maximum 100 characters allowed." })
    .trim(),
});
