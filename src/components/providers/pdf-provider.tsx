import type React from "react";
import { createContext, useContext, useEffect, useRef, useState } from "react";
import { generatePDF } from "@/utils/pdf";
import { ControlsContext } from "./controls-provider";

interface PDFProviderValue {
  pdfInfo: string | undefined;
  isGenerating: boolean;
  error: string | undefined;
  handlePreviewPDF: () => void;
  handleDownloadPDF: () => void;
}

export const PDFContext = createContext<PDFProviderValue>({
  pdfInfo: undefined,
  isGenerating: false,
  error: undefined,
  handlePreviewPDF: () => {},
  handleDownloadPDF: () => {},
});

function createSeed(): string {
  return globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random()}`;
}

function createPdfBlob(pdfBytes: Uint8Array): Blob {
  const exactBytes = new Uint8Array(pdfBytes);

  return new Blob([exactBytes.buffer], {
    type: "application/pdf",
  });
}

interface GeneratedPreview {
  url: string;
  bytes: Uint8Array;
  key: string;
}

function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

export const PDFProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [preview, setPreview] = useState<GeneratedPreview | undefined>(
    undefined,
  );
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | undefined>(undefined);
  const [seed, setSeed] = useState<string>(() => createSeed());
  const generationIdRef = useRef(0);
  const isMountedRef = useRef(true);
  const { text, fontSize, lineHeight, margin, gap, color } =
    useContext(ControlsContext);

  const configKey = [text, fontSize, lineHeight, margin, gap, color, seed].join(
    "\u0000",
  );

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  useEffect(() => {
    let isActive = true;
    const generationId = generationIdRef.current + 1;
    generationIdRef.current = generationId;
    setIsGenerating(true);

    const updatePreview = async () => {
      try {
        const pdfBytes = await generatePDF(
          text,
          fontSize,
          lineHeight,
          margin,
          gap,
          color,
          seed,
        );

        if (!isActive || generationIdRef.current !== generationId) {
          return;
        }

        const blob = createPdfBlob(pdfBytes);
        const docUrl = URL.createObjectURL(blob);
        setPreview({ url: docUrl, bytes: pdfBytes, key: configKey });
        setError(undefined);
      } catch (err) {
        if (isActive && generationIdRef.current === generationId) {
          setError(errorMessage(err));
        }
      } finally {
        if (isActive && generationIdRef.current === generationId) {
          setIsGenerating(false);
        }
      }
    };

    const timeoutId = window.setTimeout(() => {
      void updatePreview();
    }, 250);

    return () => {
      isActive = false;
      window.clearTimeout(timeoutId);
    };
  }, [text, fontSize, lineHeight, margin, gap, color, seed, configKey]);

  useEffect(() => {
    const url = preview?.url;
    return () => {
      if (url) URL.revokeObjectURL(url);
    };
  }, [preview?.url]);

  const handlePreviewPDF = () => {
    setSeed(createSeed());
  };

  const handleDownloadPDF = async () => {
    setIsGenerating(true);
    try {
      const bytes =
        preview?.key === configKey
          ? preview.bytes
          : await generatePDF(
              text,
              fontSize,
              lineHeight,
              margin,
              gap,
              color,
              seed,
            );

      const blob = createPdfBlob(bytes);
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "handwritten_text.pdf";
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 0);
      if (isMountedRef.current) setError(undefined);
    } catch (err) {
      if (isMountedRef.current) setError(errorMessage(err));
    } finally {
      if (isMountedRef.current) setIsGenerating(false);
    }
  };

  return (
    <PDFContext.Provider
      value={{
        pdfInfo: preview?.url,
        isGenerating,
        error,
        handlePreviewPDF,
        handleDownloadPDF,
      }}
    >
      {children}
    </PDFContext.Provider>
  );
};
