import { z } from "zod";

export const createBoxSchema = z.object({
  title: z.string().min(1, "お題を入力してください").max(100),
  ownerName: z.string().min(1, "あなたの名前を入力してください").max(50),
  passphrase: z
    .string()
    .min(8, "合言葉は8文字以上で設定してください")
    .max(100),
});

export const authBoxSchema = z.object({
  passphrase: z.string().min(1),
});

export const createSubmissionSchema = z.object({
  // iTunes から取得した ID と基本情報のみ保存する（artworkUrl 等は保存しない）
  trackId: z.string().min(1),
  trackName: z.string().min(1).max(200),
  artistName: z.string().min(1).max(200),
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
