import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";

export const alt = "Mi Hogar en Línea — Arriendos en Quibdó";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const cream = "#faf7f1";
const ink = "#23302a";
const forest = "#2e6c4f";
const sage = "#e9f1e6";
const goldSoft = "#faeecd";
const secondary = "#66736a";

export default async function Image() {
  const logo = await readFile(
    join(process.cwd(), "public/brand/logo-full.png"),
  );
  const logoSrc = `data:image/png;base64,${logo.toString("base64")}`;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          position: "relative",
          overflow: "hidden",
          background: cream,
          color: ink,
          fontFamily: "sans-serif",
          padding: "58px 68px 54px",
        }}
      >
        <div
          style={{
            position: "absolute",
            top: -150,
            right: -110,
            width: 430,
            height: 430,
            borderRadius: 999,
            background: sage,
          }}
        />
        <div
          style={{
            position: "absolute",
            bottom: -170,
            left: -120,
            width: 360,
            height: 360,
            borderRadius: 999,
            background: goldSoft,
          }}
        />

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 10,
              padding: "10px 18px",
              borderRadius: 999,
              background: "#fffdf8",
              color: forest,
              fontSize: 22,
              fontWeight: 700,
            }}
          >
            <div
              style={{
                width: 10,
                height: 10,
                borderRadius: 999,
                background: "#efc75e",
              }}
            />
            Quibdó · Chocó
          </div>
          <div
            style={{
              display: "flex",
              fontSize: 20,
              fontWeight: 700,
              letterSpacing: 2,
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
            alignItems: "center",
            justifyContent: "space-between",
            gap: 44,
            paddingTop: 26,
          }}
        >
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              maxWidth: 610,
            }}
          >
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                fontSize: 82,
                lineHeight: 0.98,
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
                marginTop: 24,
                fontSize: 27,
                lineHeight: 1.35,
                color: "#4f5e55",
              }}
            >
              Casas, apartamentos y habitaciones en arriendo. Busca por barrio y
              habla directo con quien publica.
            </div>
            <div
              style={{
                display: "flex",
                flexWrap: "wrap",
                marginTop: 32,
                gap: 10,
                maxWidth: 590,
                fontSize: 17,
                fontWeight: 700,
                color: forest,
              }}
            >
              <div
                style={{
                  display: "flex",
                  padding: "8px 14px",
                  borderRadius: 999,
                  background: "#fffdf8",
                }}
              >
                Publicaciones revisadas
              </div>
              <div
                style={{
                  display: "flex",
                  padding: "8px 14px",
                  borderRadius: 999,
                  background: "#fffdf8",
                }}
              >
                Contacto directo
              </div>
              <div
                style={{
                  display: "flex",
                  padding: "8px 14px",
                  borderRadius: 999,
                  background: "#fffdf8",
                }}
              >
                Dirección privada
              </div>
            </div>
          </div>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              width: 390,
              height: 330,
              borderRadius: 46,
              background: "#fffdf8",
              border: "1px solid #e6dfd3",
            }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={logoSrc} width={330} height={142} alt="" />
          </div>
        </div>
      </div>
    ),
    { ...size },
  );
}
