import { SlidersHorizontal } from "lucide-react";
import { useContext } from "react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  Popover,
  PopoverContent,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
} from "@/components/ui/popover";
import { ControlsContext } from "./providers/controls-provider";
import { Input } from "./ui/input";

const NUMBER_LIMITS = {
  fontSize: { min: 1, max: 200 },
  lineHeight: { min: 1, max: 200 },
  margin: { min: 0, max: 500 },
  gap: { min: 0, max: 100 },
};

function parseIntInRange(
  value: string,
  setValue: (next: number) => void,
  limits: { min: number; max: number },
) {
  const parsed = Number.parseInt(value, 10);
  if (!Number.isFinite(parsed)) return;
  if (parsed < limits.min || parsed > limits.max) return;
  setValue(parsed);
}

export function AdvancedControls() {
  const {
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
  } = useContext(ControlsContext);
  return (
    <Popover>
      <PopoverTrigger
        render={
          <Button variant="outline" size="icon-sm" title="Settings">
            <SlidersHorizontal className="size-4" />
          </Button>
        }
      />
      <PopoverContent
        className="w-[calc(100vw-1rem)] sm:w-72 p-3 sm:p-4"
        align="end"
      >
        <PopoverHeader>
          <PopoverTitle className="text-sm">Text Settings</PopoverTitle>
        </PopoverHeader>
        <div className="grid gap-4 mt-4">
          <div className="grid gap-2">
            <Label htmlFor="fontSize" className="text-xs">
              Font Size
            </Label>
            <Input
              id="fontSize"
              className="h-9 sm:h-8"
              type="number"
              min={NUMBER_LIMITS.fontSize.min}
              max={NUMBER_LIMITS.fontSize.max}
              value={fontSize}
              onChange={(e) =>
                parseIntInRange(
                  e.target.value,
                  setFontSize,
                  NUMBER_LIMITS.fontSize,
                )
              }
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="lineHeight" className="text-xs">
              Line Height
            </Label>
            <Input
              id="lineHeight"
              className="h-9 sm:h-8"
              type="number"
              min={NUMBER_LIMITS.lineHeight.min}
              max={NUMBER_LIMITS.lineHeight.max}
              value={lineHeight}
              onChange={(e) =>
                parseIntInRange(
                  e.target.value,
                  setLineHeight,
                  NUMBER_LIMITS.lineHeight,
                )
              }
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="margin" className="text-xs">
              Margin
            </Label>
            <Input
              id="margin"
              className="h-9 sm:h-8"
              type="number"
              min={NUMBER_LIMITS.margin.min}
              max={NUMBER_LIMITS.margin.max}
              value={margin}
              onChange={(e) =>
                parseIntInRange(e.target.value, setMargin, NUMBER_LIMITS.margin)
              }
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="gap" className="text-xs">
              Letter Gap
            </Label>
            <Input
              id="gap"
              className="h-9 sm:h-8"
              type="number"
              min={NUMBER_LIMITS.gap.min}
              max={NUMBER_LIMITS.gap.max}
              value={gap}
              onChange={(e) =>
                parseIntInRange(e.target.value, setGap, NUMBER_LIMITS.gap)
              }
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="color" className="text-xs">
              Color
            </Label>
            <Input
              id="color"
              className="h-9 sm:h-8 p-1 cursor-pointer"
              type="color"
              value={color}
              onChange={(e) => {
                setColor(e.target.value);
              }}
            />
          </div>
        </div>
      </PopoverContent>
    </Popover>
  );
}
