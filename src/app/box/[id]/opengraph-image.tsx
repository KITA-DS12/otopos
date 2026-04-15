import { ImageResponse } from "next/og";
import { adminDb } from "@/lib/firestore";
import { DEFAULT_BOX_TITLE } from "@/lib/constants";
import fs from "fs";
import path from "path";

export const alt = "おとぽすと";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const revalidate = 86400;

function loadFont(): ArrayBuffer {
  // Satori は TTF/OTF のみ対応（woff2/woff/EOT 不可）。
  // 静的ウェイトの OTF を public/fonts に同梱し fs.readFileSync で直接読む。
  const fontPath = path.join(process.cwd(), "public/fonts/NotoSansJP-Bold.otf");
  const buffer = fs.readFileSync(fontPath);
  // Node.js Buffer のバイトオフセットを考慮して正確な ArrayBuffer スライスを返す
  return buffer.buffer.slice(buffer.byteOffset, buffer.byteOffset + buffer.byteLength) as ArrayBuffer;
}

function truncate(text: string, max: number): string {
  return text.length <= max ? text : text.slice(0, max - 1) + "…";
}

// 文字コードポイントで全角（CJK・ひらがな・カタカナ等）か判定し、
// フォントサイズ基準の推定描画幅を返す
function estimateCharWidth(ch: string, fontSize: number): number {
  const cp = ch.codePointAt(0) ?? 0;
  const isFullWidth =
    (cp >= 0x1100 && cp <= 0x115f) ||   // ハングル母音字母
    (cp >= 0x2e80 && cp <= 0x303e) ||   // CJK 部首・記号
    (cp >= 0x3041 && cp <= 0x33bf) ||   // ひらがな・カタカナ・CJK記号
    (cp >= 0x4e00 && cp <= 0x9fff) ||   // CJK統合漢字
    (cp >= 0xac00 && cp <= 0xd7af) ||   // ハングル音節
    (cp >= 0xf900 && cp <= 0xfaff) ||   // CJK互換漢字
    (cp >= 0xfe10 && cp <= 0xfe1f) ||   // 縦書き形
    (cp >= 0xfe30 && cp <= 0xfe6f) ||   // CJK互換形
    (cp >= 0xff00 && cp <= 0xffef);     // 全角英数・半角カタカナ
  return isFullWidth ? fontSize : fontSize * 0.55;
}

// 描画幅の推定値からテキストが1行に収まるかを判定する
function fitsOnOneLine(text: string, fontSize: number, maxWidth: number): boolean {
  let total = 0;
  for (const ch of text) {
    total += estimateCharWidth(ch, fontSize);
    if (total > maxWidth) return false;
  }
  return true;
}

export default async function Image({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const [fontData, boxDoc] = await Promise.all([
    Promise.resolve(loadFont()),
    adminDb.collection("boxes").doc(id).get(),
  ]);

  const rawTitle = boxDoc.exists
    ? boxDoc.data()?.title || DEFAULT_BOX_TITLE
    : DEFAULT_BOX_TITLE;

  const title = truncate(rawTitle, 52);

  // padding 80px × 2 を引いたコンテンツ幅に収まるか推定
  const FONT_SIZE = 56;
  const CONTENT_WIDTH = 1200 - 80 * 2;
  const oneLine = fitsOnOneLine(title, FONT_SIZE, CONTENT_WIDTH);

  return new ImageResponse(
    (
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          width: "100%",
          height: "100%",
          backgroundColor: "#faf9f7",
          padding: "72px 80px",
          position: "relative",
          fontFamily: "Noto Sans JP",
        }}
      >
        {/* トップアクセントバー */}
        <div
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            height: "10px",
            backgroundColor: "#d94f3d",
            display: "flex",
          }}
        />

        {/* サービス名 */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "14px",
            marginBottom: "52px",
          }}
        >
          <div
            style={{
              display: "flex",
              width: "52px",
              height: "52px",
              backgroundColor: "#d94f3d",
              borderRadius: "14px",
              alignItems: "center",
              justifyContent: "center",
              color: "white",
              fontSize: "28px",
            }}
          >
            ♪
          </div>
          <span
            style={{
              fontSize: "30px",
              fontWeight: 700,
              color: "#d94f3d",
              letterSpacing: "0.08em",
            }}
          >
            おとぽすと
          </span>
        </div>

        {/* タイトル: 1行なら中央寄せ、複数行なら左寄せ */}
        <div
          style={{
            flex: 1,
            display: "flex",
            alignItems: "center",
            justifyContent: oneLine ? "center" : "flex-start",
          }}
        >
          <p
            style={{
              fontSize: `${FONT_SIZE}px`,
              fontWeight: 700,
              color: "#1c1917",
              lineHeight: 1.6,
              margin: 0,
              textAlign: oneLine ? "center" : "left",
            }}
          >
            {title}
          </p>
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [
        {
          name: "Noto Sans JP",
          data: fontData,
          weight: 700,
        },
      ],
    }
  );
}
