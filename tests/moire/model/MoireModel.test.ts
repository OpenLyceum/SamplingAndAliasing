import { beforeEach, describe, expect, it } from "vitest";
import { foldedFrequency } from "../../../src/common/model/aliasing.js";
import { MoireModel } from "../../../src/moire/model/MoireModel.js";

describe("MoireModel", () => {
  let model: MoireModel;
  beforeEach(() => {
    model = new MoireModel();
  });

  it("gives 11 mm bands for 1.0 mm stripes under a 1.1 mm grid", () => {
    expect(model.bandSpacingProperty.value).toBeCloseTo(11, 10);
  });

  it("is ordinary aliasing when the grid is not tilted", () => {
    for (let k = 80; k <= 125; k++) {
      model.gridSpacingProperty.value = k / 100;
      const folded = foldedFrequency(1, 100 / k);
      expect(model.bandFrequencyProperty.value.magnitude).toBeCloseTo(folded, 9);
    }
  });

  it("has no bands when the patterns are identical", () => {
    model.gridSpacingProperty.value = 1;
    expect(model.bandSpacingProperty.value).toBe(Number.POSITIVE_INFINITY);
    model.checkEstimate();
    expect(model.verdict).toBe("noBands");
  });

  it("follows d / (2 sin(θ/2)) for equal spacings at an angle", () => {
    model.gridSpacingProperty.value = 1;
    for (const degrees of [2, -5, 10, 15]) {
      model.gridAngleProperty.value = degrees;
      const expected = 1 / (2 * Math.sin((Math.abs(degrees) * Math.PI) / 360));
      expect(model.bandSpacingProperty.value).toBeCloseTo(expected, 9);
    }
  });

  it("judges estimates within ten percent and recognizes bands too coarse to measure", () => {
    const judge = (estimate: number) => {
      model.estimateProperty.value = estimate;
      model.checkEstimate();
      return model.verdict;
    };
    expect(judge(11.5)).toBe("close");
    expect(judge(5)).toBe("tooSmall");
    expect(judge(20)).toBe("tooLarge");
    model.gridAngleProperty.value = 1;
    expect(model.verdict).toBeNull();
    model.gridAngleProperty.value = 0;
    model.gridSpacingProperty.value = 1.01;
    expect(judge(40)).toBe("tooCoarse");
  });

  it("keeps the verdict while only the shift changes", () => {
    model.checkEstimate();
    model.gridShiftProperty.value = 0.5;
    expect(model.verdict).toBe("tooSmall");
  });
});
