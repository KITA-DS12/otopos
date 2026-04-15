import { ImageResponse } from "next/og";
import fs from "fs";
import path from "path";

export const alt = "おとぽすと";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

function loadFont(): ArrayBuffer {
  const fontPath = path.join(process.cwd(), "public/fonts/NotoSansJP-Bold.otf");
  const buffer = fs.readFileSync(fontPath);
  return buffer.buffer.slice(buffer.byteOffset, buffer.byteOffset + buffer.byteLength) as ArrayBuffer;
}

export default function Image() {
  const fontData = loadFont();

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

        {/* キャッチコピー */}
        <div
          style={{
            flex: 1,
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            gap: "20px",
          }}
        >
          <p
            style={{
              fontSize: "56px",
              fontWeight: 700,
              color: "#1c1917",
              lineHeight: 1.5,
              margin: 0,
              whiteSpace: "pre-line",
            }}
          >
            {"お題を投げると、\nおすすめの曲が集まる。"}
          </p>
          <p
            style={{
              fontSize: "28px",
              color: "#78716c",
              margin: 0,
              lineHeight: 1.6,
            }}
          >
            登録不要、匿名で気軽におすすめを送れます。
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
