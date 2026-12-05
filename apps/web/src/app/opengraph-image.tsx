import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";

export const alt = "Mi Hogar en Línea — Arriendos en Quibdó";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const cream = "#faf7f1";
const ink = "#23352c";
const forest = "#32634d";
const secondary = "#526359";
const line = "#dce3dc";

export default async function Image() {
  const [logo, regular, bold, extraBold] = await Promise.all([
    readFile(join(process.cwd(), "public/brand/logo-full-og.png")),
    readFile(join(process.cwd(), "public/fonts/nunito-400.woff")),
    readFile(join(process.cwd(), "public/fonts/nunito-700.woff")),
    readFile(join(process.cwd(), "public/fonts/nunito-800.woff")),
  ]);
  const logoSrc = `data:image/png;base64,${logo.toString("base64")}`;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          background: cream,
          color: ink,
          fontFamily: "Nunito",
          padding: "54px 68px 46px",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={logoSrc} width={286} height={123} alt="" />
          <div
            style={{
              display: "flex",
              fontSize: 18,
              fontWeight: 700,
              letterSpacing: 4,
              textTransform: "uppercase",
              color: secondary,
            }}
          >
            Arriendo de vivienda
          </div>
        </div>

        <div
          style={{
            display: "flex",
            flex: 1,
            flexDirection: "column",
            justifyContent: "center",
            paddingTop: 10,
          }}
        >
          <div
            style={{
              display: "flex",
              fontSize: 20,
              fontWeight: 800,
              letterSpacing: 3,
              textTransform: "uppercase",
              color: forest,
            }}
          >
            Quibdó, Chocó
          </div>
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              marginTop: 16,
              fontSize: 88,
              lineHeight: 1,
              letterSpacing: -4,
              fontWeight: 800,
            }}
          >
            <div style={{ display: "flex" }}>Un hogar más</div>
            <div style={{ display: "flex" }}>cerca de ti.</div>
          </div>
          <div
            style={{
              display: "flex",
              maxWidth: 700,
              marginTop: 24,
              fontSize: 27,
              lineHeight: 1.4,
              color: "#4f5e55",
            }}
          >
            Casas, apartamentos y habitaciones en arriendo. Busca por barrio y
            habla directo con quien publica.
          </div>
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            gap: 32,
            borderTop: `1px solid ${line}`,
            paddingTop: 22,
          }}
        >
          {[
            ["Publicaciones revisadas", "Cada aviso pasa por moderación"],
            ["Contacto directo", "Habla con quien publica"],
            ["Dirección privada", "El barrio es público"],
          ].map(([title, detail]) => (
            <div
              key={title}
              style={{
                display: "flex",
                flexDirection: "column",
                maxWidth: 330,
              }}
            >
              <div
                style={{
                  display: "flex",
                  fontSize: 18,
                  fontWeight: 800,
                  color: forest,
                }}
              >
                {title}
              </div>
              <div
                style={{
                  display: "flex",
                  marginTop: 4,
                  fontSize: 16,
                  color: secondary,
                }}
              >
                {detail}
              </div>
            </div>
          ))}
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [
        { name: "Nunito", data: regular, weight: 400, style: "normal" },
        { name: "Nunito", data: bold, weight: 700, style: "normal" },
        { name: "Nunito", data: extraBold, weight: 800, style: "normal" },
      ],
    },
  );
}
