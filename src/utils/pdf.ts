function hashSeed(seed: string): number {
  let hash = 2166136261;

  for (let index = 0; index < seed.length; index += 1) {
    hash ^= seed.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }

  return hash >>> 0 || 1;
}

function createSeededRandom(seed: string): () => number {
  let state = hashSeed(seed);

  return () => {
    state += 0x6d2b79f5;

    let value = state;
    value = Math.imul(value ^ (value >>> 15), value | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);

    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}

function hexToRgb(hex: string): { r: number; g: number; b: number } {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  if (!result) return { r: 0, g: 0, b: 0 };
  const r = result[1];
  const g = result[2];
  const b = result[3];
  if (!r || !g || !b) return { r: 0, g: 0, b: 0 };
  return {
    r: Number.parseInt(r, 16),
    g: Number.parseInt(g, 16),
    b: Number.parseInt(b, 16),
  };
}

const isLatinLike = (char: string): boolean =>
  /^[a-zA-Z0-9()[\]\-_?!:;.,'"|]+$/.test(char);

const FONT_URLS = [
  "/fonts/QEBradenHill.ttf",
  "/fonts/QECarolineMutiboko.ttf",
  "/fonts/QEDavidReid.ttf",
  "/fonts/QEHerbertCooper.ttf",
  "/fonts/QEJeffDungan.ttf",
  "/fonts/QEKunjarScript.ttf",
  "/fonts/QESamRoberts2.ttf",
  "/fonts/QETonyFlores.ttf",
  "/fonts/QEVRead.ttf",
  "/fonts/QEVickyCaulfield.ttf",
];
const FALLBACK_FONT_URL = "/fonts/Ubuntu-R.ttf";

const fontBytesCache = new Map<string, Promise<ArrayBuffer>>();

function loadFontBytes(url: string): Promise<ArrayBuffer> {
  const cached = fontBytesCache.get(url);
  if (cached) return cached;

  const pending = fetch(url).then((response) => {
    if (!response.ok) {
      throw new Error(
        `Failed to load font ${url}: ${response.status} ${response.statusText}`,
      );
    }
    return response.arrayBuffer();
  });
  pending.catch(() => {
    fontBytesCache.delete(url);
  });
  fontBytesCache.set(url, pending);
  return pending;
}

function validateLayoutParams(
  fontsize: number,
  lineheight: number,
  margin: number,
  lettergap: number,
): void {
  if (!Number.isFinite(fontsize) || fontsize <= 0) {
    throw new RangeError(`Invalid font size: ${fontsize}`);
  }
  if (!Number.isFinite(lineheight) || lineheight <= 0) {
    throw new RangeError(`Invalid line height: ${lineheight}`);
  }
  if (!Number.isFinite(margin) || margin < 0) {
    throw new RangeError(`Invalid margin: ${margin}`);
  }
  if (!Number.isFinite(lettergap) || lettergap < 0) {
    throw new RangeError(`Invalid letter gap: ${lettergap}`);
  }
}

const generatePDF = async (
  text: string,
  fontsize: number,
  lineheight: number,
  margin: number,
  lettergap: number,
  color: string,
  seed: string,
): Promise<Uint8Array> => {
  validateLayoutParams(fontsize, lineheight, margin, lettergap);

  const { PDFDocument, rgb } = await import("pdf-lib");
  const fontkit = (await import("@pdf-lib/fontkit")).default;

  const pdfDoc = await PDFDocument.create();
  pdfDoc.registerFontkit(fontkit);
  const embeddedFonts = await Promise.all(
    FONT_URLS.map((url) =>
      loadFontBytes(url).then((fontData) => pdfDoc.embedFont(fontData)),
    ),
  );
  const defaultFont = await pdfDoc.embedFont(
    await loadFontBytes(FALLBACK_FONT_URL),
  );

  const fontSize = fontsize;
  const { r: rVal, g: gVal, b: bVal } = hexToRgb(color);
  const fontColor = rgb(rVal / 255, gVal / 255, bVal / 255);
  const lineHeight = lineheight;
  const pageMargin = margin;
  const gap = lettergap * 0.1;
  const lineJitter = 0.15;
  const random = createSeededRandom(seed);

  const getFont = (index: number) => {
    const f = embeddedFonts[index];
    return f !== undefined
      ? f
      : embeddedFonts[0] !== undefined
        ? embeddedFonts[0]
        : defaultFont;
  };

  let currentPage = pdfDoc.addPage();
  let currentY = currentPage.getHeight() - pageMargin;
  let currentX = pageMargin;
  const paragraphs = text.split("\n");

  for (const paragraph of paragraphs) {
    const words = paragraph.split(/\s+/).filter(Boolean);
    let fontIndex = Math.floor(random() * embeddedFonts.length);

    for (const word of words) {
      const letters = [...word].map((letter) => {
        const font = isLatinLike(letter) ? getFont(fontIndex) : defaultFont;
        const width = font.widthOfTextAtSize(letter, fontSize) + gap;
        fontIndex = Math.floor(random() * embeddedFonts.length);
        return { letter, font, width };
      });
      const wordWidth = letters.reduce((sum, item) => sum + item.width, 0);

      if (
        currentX > pageMargin &&
        currentX + wordWidth > currentPage.getWidth() - pageMargin
      ) {
        currentY -= lineHeight;
        currentX = pageMargin;
      }

      if (currentY < pageMargin + fontSize) {
        currentPage = pdfDoc.addPage();
        currentY = currentPage.getHeight() - pageMargin;
      }

      for (const { letter, font, width } of letters) {
        currentPage.drawText(letter, {
          x: currentX,
          y: currentY + (random() - 0.5) * lineJitter * fontSize,
          size: fontSize,
          font,
          color: fontColor,
        });
        currentX += width;
      }
      currentX += defaultFont.widthOfTextAtSize("  ", fontSize) + gap;
    }
    currentY -= lineHeight;
    currentX = pageMargin;
  }

  const pdfBytes = await pdfDoc.save();

  return pdfBytes;
};

export {
  createSeededRandom,
  FALLBACK_FONT_URL,
  FONT_URLS,
  generatePDF,
  hashSeed,
  hexToRgb,
  isLatinLike,
};
