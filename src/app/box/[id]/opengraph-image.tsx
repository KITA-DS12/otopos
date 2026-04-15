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

        {/* タイトル */}
        <div
          style={{
            flex: 1,
            display: "flex",
            alignItems: "center",
          }}
        >
          <p
            style={{
              fontSize: "56px",
              fontWeight: 700,
              color: "#1c1917",
              lineHeight: 1.6,
              margin: 0,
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
