import { describe, expect, it } from "vitest";
import { cosineAt, foldedFrequency, foldSigned, isAtNyquist } from "../../../src/common/model/aliasing.js";
import { ChoiceCheck } from "../../../src/common/model/ChoiceCheck.js";

describe("foldSigned", () => {
  it("leaves frequencies below half the sampling rate alone", () => {
    expect(foldSigned(3, 10)).toBeCloseTo(3, 12);
    expect(foldSigned(-3, 10)).toBeCloseTo(-3, 12);
  });

  it("turns frequencies just under the sampling rate into slow backward ones", () => {
    expect(foldSigned(11.2, 12)).toBeCloseTo(-0.8, 12);
    expect(foldSigned(12.8, 12)).toBeCloseTo(0.8, 12);
  });

  it("returns exactly zero for every multiple of the rate, despite rounding", () => {
    expect(foldSigned(0, 7)).toBe(0);
    for (let k = 1; k < 40; k++) {
      expect(foldSigned(0.1 * k, 0.1)).toBe(0);
    }
  });

  it("returns plus half the rate at the tie, and flags it", () => {
    expect(foldSigned(5, 10)).toBe(5);
    expect(foldSigned(15, 10)).toBe(5);
    expect(isAtNyquist(15, 10)).toBe(true);
    expect(isAtNyquist(14.99, 10)).toBe(false);
    expect(isAtNyquist(10, 10)).toBe(false);
  });

  it("gives a cosine with the same samples", () => {
    for (let fs = 2; fs <= 30; fs++) {
      for (let f = 0; f <= 60; f++) {
        const folded = foldedFrequency(f, fs);
        expect(folded).toBeLessThanOrEqual(fs / 2 + 1e-9);
        for (let n = 0; n < fs; n++) {
          expect(cosineAt(folded, n / fs)).toBeCloseTo(cosineAt(f, n / fs), 8);
        }
      }
    }
  });
});

describe("ChoiceCheck", () => {
  it("keeps the submitted answer when the live choice changes", () => {
    const check = new ChoiceCheck<string>("a");
    check.choiceProperty.value = "b";
    expect(check.submittedProperty.value).toBeNull();
    check.submit();
    check.choiceProperty.value = "c";
    expect(check.submittedProperty.value).toBe("b");
    check.reset();
    expect(check.choiceProperty.value).toBe("a");
    expect(check.submittedProperty.value).toBeNull();
  });
});
