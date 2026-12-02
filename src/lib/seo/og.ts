import fs from "node:fs";
import path from "node:path";
import satori, { type Font } from "satori";
import sharp from "sharp";

export interface OgRenderInput {
  title: string;
  subtitle: string;
  eyebrow: string;
  tags: readonly string[];
  siteHost: string;
  badge?: string;
  /** Ruta absoluta a la imagen de portada del proyecto (opcional). */
  coverPath?: string;
}

type SatoriNode = {
  type: string;
  props: {
    style?: Record<string, string | number>;
    src?: string;
    width?: number;
    height?: number;
    children?: SatoriNode | SatoriNode[] | string;
  };
};

let cachedFonts: Font[] | null = null;

function findRepoRoot(): string {
  let dir = import.meta.dirname;
  for (let i = 0; i < 6; i += 1) {
    if (fs.existsSync(path.join(dir, "package.json"))) return dir;
    dir = path.dirname(dir);
  }
  return process.cwd();
}

function loadFonts(): Font[] {
  if (cachedFonts) return cachedFonts;
  const root = findRepoRoot();
  const read = (rel: string): Buffer => fs.readFileSync(path.join(root, "node_modules", rel));

  cachedFonts = [
    {
      name: "Space Grotesk",
      data: read("@fontsource/space-grotesk/files/space-grotesk-latin-700-normal.woff"),
      weight: 700,
      style: "normal",
    },
    {
      name: "Inter",
      data: read("@fontsource/inter/files/inter-latin-400-normal.woff"),
      weight: 400,
      style: "normal",
    },
    {
      name: "Inter",
      data: read("@fontsource/inter/files/inter-latin-600-normal.woff"),
      weight: 600,
      style: "normal",
    },
    {
      name: "IBM Plex Mono",
      data: read("@fontsource/ibm-plex-mono/files/ibm-plex-mono-latin-400-normal.woff"),
      weight: 400,
      style: "normal",
    },
  ];
  return cachedFonts;
}

async function loadCoverDataUri(coverPath?: string): Promise<string | undefined> {
  if (!coverPath || !fs.existsSync(coverPath)) return undefined;
  const buf = await sharp(coverPath)
    .resize(440, 275, { fit: "cover", position: "center" })
    .png()
    .toBuffer();
  return `data:image/png;base64,${buf.toString("base64")}`;
}

function el(
  type: string,
  style: Record<string, string | number>,
  children?: SatoriNode | SatoriNode[] | string,
): SatoriNode {
  return { type, props: { style, ...(children !== undefined ? { children } : {}) } };
}

export async function renderOgPng(input: OgRenderInput): Promise<Buffer> {
  const coverUri = await loadCoverDataUri(input.coverPath);
  const titleSize = input.title.length > 26 ? 50 : input.title.length > 16 ? 60 : 72;
  const tags = input.tags.slice(0, 5);

  const leftCol = el(
    "div",
    {
      display: "flex",
      flexDirection: "column",
      justifyContent: "space-between",
      flex: 1,
      minWidth: 0,
      paddingRight: coverUri ? 40 : 0,
    },
    [
      el("div", { display: "flex", flexDirection: "column", gap: 18 }, [
        el("div", { display: "flex", alignItems: "center", gap: 12 }, [
          el(
            "span",
            {
              display: "flex",
              alignItems: "center",
              padding: "6px 14px",
              borderRadius: 999,
              backgroundColor: "#1E40AF",
              color: "#FFFFFF",
              fontFamily: "IBM Plex Mono",
              fontSize: 16,
              letterSpacing: "0.06em",
            },
            input.eyebrow.toUpperCase(),
          ),
          ...(input.badge
            ? [
                el(
                  "span",
                  {
                    display: "flex",
                    alignItems: "center",
                    padding: "6px 14px",
                    borderRadius: 999,
                    border: "1px solid #2A3550",
                    backgroundColor: "#17203B",
                    color: "#8DA7FF",
                    fontFamily: "Inter",
                    fontWeight: 600,
                    fontSize: 16,
                  },
                  input.badge,
                ),
              ]
            : []),
        ]),
        el(
          "div",
          {
            display: "flex",
            color: "#EEF2F8",
            fontFamily: "Space Grotesk",
            fontWeight: 700,
            fontSize: titleSize,
            lineHeight: 1.05,
            letterSpacing: "-0.03em",
          },
          input.title,
        ),
        el(
          "div",
          {
            display: "flex",
            color: "#97A0B0",
            fontFamily: "Inter",
            fontWeight: 400,
            fontSize: 24,
            lineHeight: 1.4,
          },
          input.subtitle,
        ),
      ]),
      el(
        "div",
        {
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          borderTop: "1px solid #232C40",
          paddingTop: 22,
          marginTop: 24,
        },
        [
          el(
            "div",
            { display: "flex", gap: 10, flexWrap: "wrap" },
            tags.map((tag) =>
              el(
                "span",
                {
                  display: "flex",
                  padding: "6px 14px",
                  borderRadius: 999,
                  border: "1px solid #27324A",
                  backgroundColor: "#141925",
                  color: "#C4CDDD",
                  fontFamily: "IBM Plex Mono",
                  fontSize: 16,
                },
                tag,
              ),
            ),
          ),
          el(
            "span",
            {
              display: "flex",
              color: "#8DA7FF",
              fontFamily: "IBM Plex Mono",
              fontSize: 18,
            },
            input.siteHost,
          ),
        ],
      ),
    ],
  );

  const rightCol = coverUri
    ? el(
        "div",
        {
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          width: 448,
          flexShrink: 0,
        },
        [
          el(
            "div",
            {
              display: "flex",
              flexDirection: "column",
              borderRadius: 20,
              border: "1px solid #2A3550",
              backgroundColor: "#141925",
              overflow: "hidden",
            },
            [
              el(
                "div",
                {
                  display: "flex",
                  alignItems: "center",
                  gap: 8,
                  padding: "12px 16px",
                  borderBottom: "1px solid #232C40",
                  backgroundColor: "#111622",
                },
                [
                  el("div", {
                    width: 10,
                    height: 10,
                    borderRadius: 999,
                    backgroundColor: "#3A455E",
                  }),
                  el("div", {
                    width: 10,
                    height: 10,
                    borderRadius: 999,
                    backgroundColor: "#3A455E",
                  }),
                  el("div", {
                    width: 10,
                    height: 10,
                    borderRadius: 999,
                    backgroundColor: "#3A455E",
                  }),
                ],
              ),
              {
                type: "img",
                props: {
                  src: coverUri,
                  width: 440,
                  height: 275,
                  style: { width: 446, height: 278, objectFit: "cover" },
                },
              },
            ],
          ),
        ],
      )
    : undefined;

  const tree = el(
    "div",
    {
      display: "flex",
      width: 1200,
      height: 630,
      padding: 48,
      backgroundColor: "#0A0D14",
      backgroundImage:
        "radial-gradient(circle at 88% 15%, rgba(30, 64, 175, 0.28) 0%, rgba(10, 13, 20, 0) 55%)",
    },
    [
      el(
        "div",
        {
          display: "flex",
          flex: 1,
          padding: 44,
          borderRadius: 28,
          border: "1px solid #222B3E",
          backgroundColor: "#101520",
          justifyContent: "space-between",
          alignItems: "stretch",
        },
        rightCol ? [leftCol, rightCol] : [leftCol],
      ),
    ],
  );

  // satori acepta un ReactNode-compatible object tree en runtime.
  const svg = await satori(tree as unknown as Parameters<typeof satori>[0], {
    width: 1200,
    height: 630,
    fonts: loadFonts(),
  });

  return sharp(Buffer.from(svg)).png({ compressionLevel: 9 }).toBuffer();
}
