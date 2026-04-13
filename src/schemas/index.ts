import { z } from "zod";

export const createBoxSchema = z.object({
  title: z.string().max(100).optional(),
  passphrase: z
    .string()
    .min(4, "合言葉は4文字以上で設定してください")
    .max(100),
});

export const authBoxSchema = z.object({
  passphrase: z.string().min(1),
});

export const createSubmissionSchema = z.object({
  trackId: z.string().min(1),
  trackName: z.string().min(1).max(200),
  artistName: z.string().min(1).max(200),
  artworkUrl: z.string().url(),
  previewUrl: z.string().url(),
  trackViewUrl: z.string().url(),
  comment: z.string().max(300).optional().default(""),
  nickname: z.string().max(50).optional().default("匿名"),
});

export const createReplySchema = z.object({
  comment: z.string().min(1).max(300),
});

export type CreateBoxInput = z.infer<typeof createBoxSchema>;
export type AuthBoxInput = z.infer<typeof authBoxSchema>;
export type CreateSubmissionInput = z.infer<typeof createSubmissionSchema>;
export type CreateReplyInput = z.infer<typeof createReplySchema>;
