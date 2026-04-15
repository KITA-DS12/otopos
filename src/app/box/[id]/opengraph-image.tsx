import { ImageResponse } from "next/og";
import { adminDb } from "@/lib/firestore";
import { DEFAULT_BOX_TITLE } from "@/lib/constants";

export const alt = "おとぽすと";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const revalidate = 86400;

async function loadFont(): Promise<ArrayBuffer> {
  // Satori は woff2 未対応のため、TTF を返す古い UA を使用する
  const css = await fetch(
    "https://fonts.googleapis.com/css2?family=Noto+Sans+JP:wght@700",
    {
      headers: {
        "User-Agent":
          "Mozilla/4.0 (compatible; MSIE 6.0; Windows NT 5.1; SV1)",
      },
    }
  ).then((r) => r.text());

  const url = css.match(/src: url\((.+?)\) format\('truetype'\)/)?.[1]
    ?? css.match(/src: url\((.+?)\)/)?.[1];
  if (!url) throw new Error("Font URL not found");
  return fetch(url).then((r) => r.arrayBuffer());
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
    loadFont(),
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
