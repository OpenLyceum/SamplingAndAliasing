import { beforeEach, describe, expect, it } from "vitest";
import { cosineAt } from "../../../src/common/model/aliasing.js";
import { FilterFirstModel, lowPassGain, signalAt } from "../../../src/filter-first/model/FilterFirstModel.js";

describe("lowPassGain", () => {
  it("is 1 at zero, 1/√2 at the cutoff and falls as the fourth power beyond it", () => {
    expect(lowPassGain(0, 8)).toBe(1);
    expect(lowPassGain(8, 8)).toBeCloseTo(Math.SQRT1_2, 12);
    expect(lowPassGain(800, 8) / lowPassGain(1600, 8)).toBeCloseTo(16, 6);
  });
});

describe("FilterFirstModel", () => {
  let model: FilterFirstModel;
  beforeEach(() => {
    model = new FilterFirstModel();
  });

  it("starts with an alias inside the passband, so filtering first is better", () => {
    expect(model.sampleFirstProperty.value.interference.frequency).toBeCloseTo(2, 10);
    expect(model.betterOrderProperty.value).toBe("filterFirst");
    // Separate tones: the error power is half the sum of the squared amplitude errors.
    const { tone, interference } = model.sampleFirstProperty.value;
    const expected = Math.sqrt(((tone.amplitude - 1) ** 2 + interference.amplitude ** 2) / 2);
    expect(model.sampleFirstErrorProperty.value).toBeCloseTo(expected, 10);
  });

  it("gives the same output in both orders when nothing is aliased", () => {
    model.samplingRateProperty.value = 60;
    expect(model.betterOrderProperty.value).toBe("same");
    expect(model.filterFirstProperty.value.interference.amplitude).toBeCloseTo(
      model.sampleFirstProperty.value.interference.amplitude,
      12,
    );
  });

  it("lets filtering afterward work when the alias lands above the cutoff", () => {
    model.interferenceProperty.value = 50;
    model.samplingRateProperty.value = 90; // alias at 40 Hz
    model.cutoffProperty.value = 10;
    expect(model.sampleFirstProperty.value.interference.frequency).toBeCloseTo(40, 10);
    expect(model.betterOrderProperty.value).toBe("same");
  });

  it("adds an alias at the tone's own frequency to the tone", () => {
    model.samplingRateProperty.value = 25; // 22 Hz folds to 3 Hz
    const gain = lowPassGain(3, 8);
    expect(model.sampleFirstErrorProperty.value).toBeCloseTo((gain * 1.6 - 1) / Math.SQRT2, 10);
  });

  it("matches the filtered continuous signal at every sample of the filter-first output", () => {
    for (const rate of [20, 24, 37, 61, 130]) {
      for (let interference = 12; interference <= 60; interference++) {
        model.samplingRateProperty.value = rate;
        model.interferenceProperty.value = interference;
        for (let n = 0; n < rate; n += 3) {
          const time = n / rate;
          const analog =
            lowPassGain(3, 8) * cosineAt(3, time) + 0.6 * lowPassGain(interference, 8) * cosineAt(interference, time);
          expect(signalAt(model.filterFirstProperty.value, time)).toBeCloseTo(analog, 8);
        }
      }
    }
  });

  it("reveals the outputs with the verdict and withdraws the verdict on a change", () => {
    model.submitPrediction();
    expect(model.showOutputsProperty.value).toBe(true);
    expect(model.check.submittedProperty.value).toBe("same");
    model.cutoffProperty.value = 20;
    expect(model.check.submittedProperty.value).toBeNull();
    expect(model.showOutputsProperty.value).toBe(true);
    model.reset();
    expect(model.showOutputsProperty.value).toBe(false);
  });
});
