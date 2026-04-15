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
  const fontPath = path.join(process.cwd(), "public/fonts/NotoSansJP-Bold.otf");
  const buffer = fs.readFileSync(fontPath);
  return buffer.buffer.slice(buffer.byteOffset, buffer.byteOffset + buffer.byteLength) as ArrayBuffer;
}

function truncate(text: string, max: number): string {
  return text.length <= max ? text : text.slice(0, max - 1) + "…";
}

export default async function Image({
  params,
}: {
  params: Promise<{ id: string; subId: string }>;
}) {
  const { id, subId } = await params;

  const [fontData, subDoc, boxDoc] = await Promise.all([
    Promise.resolve(loadFont()),
    adminDb.collection("boxes").doc(id).collection("submissions").doc(subId).get(),
    adminDb.collection("boxes").doc(id).get(),
  ]);

  const trackName = subDoc.exists ? truncate(subDoc.data()?.trackName ?? "", 36) : "おとぽすと";
  const artistName = subDoc.exists ? truncate(subDoc.data()?.artistName ?? "", 40) : "";
  const comment = subDoc.exists ? truncate(subDoc.data()?.comment ?? "", 50) : "";
  const boxTitle = boxDoc.exists
    ? truncate(boxDoc.data()?.title || DEFAULT_BOX_TITLE, 30)
    : DEFAULT_BOX_TITLE;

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
            marginBottom: "40px",
          }}
        >
          <div
            style={{
              display: "flex",
              width: "44px",
              height: "44px",
              backgroundColor: "#d94f3d",
              borderRadius: "12px",
              alignItems: "center",
              justifyContent: "center",
              color: "white",
              fontSize: "24px",
            }}
          >
            ♪
          </div>
          <span
            style={{
              fontSize: "26px",
              fontWeight: 700,
              color: "#d94f3d",
              letterSpacing: "0.08em",
            }}
          >
            おとぽすと
          </span>
        </div>

        {/* 楽曲情報 */}
        <div
          style={{
            flex: 1,
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            gap: "12px",
          }}
        >
          <p
            style={{
              fontSize: "56px",
              fontWeight: 700,
              color: "#1c1917",
              lineHeight: 1.3,
              margin: 0,
            }}
          >
            {trackName}
          </p>
          <p
            style={{
              fontSize: "30px",
              fontWeight: 700,
              color: "#78716c",
              margin: 0,
            }}
          >
            {artistName}
          </p>

          {/* 投稿者コメント */}
          {comment && (
            <div
              style={{
                display: "flex",
                marginTop: "8px",
                backgroundColor: "#f0efed",
                borderRadius: "16px",
                padding: "18px 24px",
              }}
            >
              <p
                style={{
                  fontSize: "26px",
                  color: "#44403c",
                  margin: 0,
                  lineHeight: 1.6,
                }}
              >
                {comment}
              </p>
            </div>
          )}
        </div>

        {/* ボトム: お題の文脈 */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "10px",
            marginTop: "32px",
            paddingTop: "24px",
            borderTop: "1px solid #e7e5e4",
          }}
        >
          <span style={{ fontSize: "18px", color: "#a8a29e" }}>Q.</span>
          <p
            style={{
              fontSize: "20px",
              color: "#78716c",
              margin: 0,
            }}
          >
            {boxTitle}
          </p>
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [{ name: "Noto Sans JP", data: fontData, weight: 700 }],
    }
  );
}
