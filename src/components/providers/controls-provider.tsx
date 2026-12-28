import type React from "react";
import { createContext, useState } from "react";
import { DefaultText, presets } from "@/utils/defaults";

const defaultPreset = presets.medium;

interface ControlsValue {
  fontSize: number;
  setFontSize: (fontSize: number) => void;
  lineHeight: number;
  setLineHeight: (lineHeight: number) => void;
  margin: number;
  setMargin: (margin: number) => void;
  gap: number;
  setGap: (gap: number) => void;
  color: string;
  setColor: (color: string) => void;
  text: string;
  setText: (text: string) => void;
  handlePresetChange: (preset: string) => void;
}

export const ControlsContext = createContext<ControlsValue>({
  fontSize: defaultPreset.fontSize,
  setFontSize: () => {},
  lineHeight: defaultPreset.lineHeight,
  setLineHeight: () => {},
  margin: defaultPreset.margin,
  setMargin: () => {},
  gap: defaultPreset.gap,
  setGap: () => {},
  color: "#000000",
  setColor: () => {},
  text: "",
  setText: () => {},
  handlePresetChange: () => {},
});

export const ControlsProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [text, setText] = useState<string>(DefaultText);
  const [fontSize, setFontSize] = useState<number>(defaultPreset.fontSize);
  const [lineHeight, setLineHeight] = useState<number>(
    defaultPreset.lineHeight,
  );
  const [margin, setMargin] = useState<number>(defaultPreset.margin);
  const [gap, setGap] = useState<number>(defaultPreset.gap);
  const [color, setColor] = useState<string>("#000000");

  const handlePresetChange = (presetName: string) => {
    const presetObj = presets[presetName as keyof typeof presets];
    if (presetObj) {
      setFontSize(presetObj.fontSize);
      setLineHeight(presetObj.lineHeight);
      setMargin(presetObj.margin);
      setGap(presetObj.gap);
    }
  };

  return (
    <ControlsContext.Provider
      value={{
        fontSize,
        setFontSize,
        lineHeight,
        setLineHeight,
        margin,
        setMargin,
        gap,
        setGap,
        color,
        setColor,
        text,
        setText,
        handlePresetChange,
      }}
    >
      {children}
    </ControlsContext.Provider>
  );
};
