/**
 * formatSigned.ts
 *
 * Short number text with a true minus sign, no trailing zeros and never "−0".
 */

import { toFixed } from "scenerystack/dot";

export function formatSigned(value: number, maxDecimalPlaces: number): string {
  const rounded = Number(toFixed(value, maxDecimalPlaces));
  return rounded < 0 ? `\u2212${-rounded}` : `${Math.abs(rounded)}`;
}
