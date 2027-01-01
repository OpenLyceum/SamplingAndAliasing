import { beforeEach, describe, expect, it } from "vitest";
import {
  countMatchingSamples,
  LookalikeWavesModel,
  samplesAgree,
} from "../../../src/lookalike-waves/model/LookalikeWavesModel.js";

describe("sample comparison", () => {
  it("agrees exactly when the sum or difference of frequencies is a multiple of the rate", () => {
    for (let a = 1; a <= 12; a++) {
      for (let b = 1; b <= 30; b++) {
        for (let fs = 4; fs <= 30; fs++) {
          const rule = (a + b) % fs === 0 || (a - b) % fs === 0;
          expect(samplesAgree(a, b, fs)).toBe(rule);
        }
      }
    }
  });

  it("always agrees at both ends of the second", () => {
    expect(countMatchingSamples(2, 3, 10)).toBeGreaterThanOrEqual(2);
  });
});

describe("LookalikeWavesModel", () => {
  let model: LookalikeWavesModel;
  beforeEach(() => {
    model = new LookalikeWavesModel();
  });

  it("does not hand over a solved puzzle at startup", () => {
    expect(model.matchCountProperty.value).toBeLessThan(model.firstRateProperty.value + 1);
  });

  it("separates 2 Hz and 8 Hz at every second rate but 5, 6 and 10", () => {
    model.waveAProperty.value = 2;
    model.waveBProperty.value = 8;
    model.firstRateProperty.value = 10;
    for (let rate = 4; rate <= 30; rate++) {
      model.secondRateProperty.value = rate;
      const expected = [5, 6, 10].includes(rate) ? "stillAlike" : "separated";
      expect(model.sampleAgain().result).toBe(expected);
    }
    expect(model.trials.length).toBe(4);
  });

  it("refuses to call an unmatched or identical pair a success", () => {
    model.waveBProperty.value = 3;
    model.secondRateProperty.value = 13;
    expect(model.sampleAgain().result).toBe("notLookalike");
    model.waveBProperty.value = model.waveAProperty.value;
    expect(model.sampleAgain().result).toBe("sameWave");
    expect(model.trials.length).toBe(0);
  });

  it("withdraws the latest trial when a setting changes but keeps the record", () => {
    model.waveBProperty.value = 8;
    model.sampleAgain();
    model.secondRateProperty.value = 7;
    expect(model.latestTrialProperty.value).toBeNull();
    expect(model.trials.length).toBe(1);
    model.reset();
    expect(model.trials.length).toBe(0);
  });
});
