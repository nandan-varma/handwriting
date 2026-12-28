import type { Preset } from "./types";

export const DefaultText = `Dear Professor,

My printer ran out of ink last night, so I wrote this assignment out by hand. Please excuse the uneven letters and the few words I had to cross out.

I checked the answers twice. Question 4 took the longest; the proof on the back page is the one I want graded.

Thank you,
Alex`;

export const presets = {
  small: {
    fontSize: 12,
    lineHeight: 12,
    margin: 24,
    gap: 5,
  },
  medium: {
    fontSize: 14,
    lineHeight: 14,
    margin: 24,
    gap: 5,
  },
  large: {
    fontSize: 16,
    lineHeight: 16,
    margin: 24,
    gap: 5,
  },
} satisfies Record<string, Preset>;
