import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";

export const alt = "NEVO, Ahmed Abdelhafiez, Full Stack Developer";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const PRIMARY = "#d84e2c";

function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const STARS = Array.from({ length: 90 }, (_, i) => {
  const rnd = mulberry32(i * 2654435761 + 0x5f356495);
  const luminance = Math.pow(rnd(), 2.7);
  return {
    x: rnd() * size.width,
    y: rnd() * size.height,
    size: 1 + luminance * 2.2,
    opacity: Math.min(1, 0.2 + luminance * 0.7),
  };
});

export default async function Image() {
  const fontDir = join(process.cwd(), "src/assets/fonts");
  const [anton, josefin, mono] = await Promise.all([
    readFile(join(fontDir, "Anton-Regular.ttf")),
    readFile(join(fontDir, "JosefinSans-Regular.ttf")),
    readFile(join(fontDir, "JetBrainsMono-Medium.ttf")),
  ]);

  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        position: "relative",
        backgroundColor: "#000",
        color: "#fff",
        fontFamily: "Josefin Sans",
      }}
    >
      {STARS.map((star, i) => (
        <div
          key={i}
          style={{
            position: "absolute",
            left: star.x,
            top: star.y,
            width: star.size,
            height: star.size,
            borderRadius: 9999,
            backgroundColor: "#fff",
            opacity: star.opacity,
          }}
        />
      ))}
      <div
        style={{
          position: "absolute",
          right: -260,
          bottom: -320,
          width: 820,
          height: 820,
          borderRadius: 9999,
          backgroundImage: `radial-gradient(circle, rgba(216,78,44,0.28) 0%, rgba(216,78,44,0) 65%)`,
        }}
      />

      <div
        style={{
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          width: "100%",
          height: "100%",
          padding: "56px 72px",
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            fontFamily: "JetBrains Mono",
            fontSize: 22,
            letterSpacing: 3,
          }}
        >
          <span style={{ fontFamily: "Anton", fontSize: 40, letterSpacing: 1, color: PRIMARY }}>
            NEVO
          </span>
          <span style={{ color: "rgba(255,255,255,0.6)" }}>{"<portfolio />"}</span>
        </div>

        <div style={{ display: "flex", flexDirection: "column" }}>
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              fontFamily: "Anton",
              fontSize: 150,
              lineHeight: 0.92,
              textTransform: "uppercase",
            }}
          >
            <span style={{ color: PRIMARY }}>Full-Stack</span>
            <span
              style={{
                color: "#000",
                WebkitTextStrokeWidth: 4,
                WebkitTextStrokeColor: "rgba(255,255,255,0.9)",
              }}
            >
              Developer
            </span>
          </div>
          <span
            style={{
              marginTop: 28,
              maxWidth: 760,
              fontSize: 28,
              lineHeight: 1.35,
              color: "rgba(255,255,255,0.75)",
            }}
          >
            {"Hi! I'm Ahmed, also known as NEVO. I build fast, scalable, and responsive web apps."}
          </span>
        </div>
      </div>
    </div>,
    {
      ...size,
      fonts: [
        { name: "Anton", data: anton, style: "normal", weight: 400 },
        { name: "Josefin Sans", data: josefin, style: "normal", weight: 400 },
        { name: "JetBrains Mono", data: mono, style: "normal", weight: 500 },
      ],
    }
  );
}
