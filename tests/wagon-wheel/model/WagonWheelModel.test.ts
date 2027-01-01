import { beforeEach, describe, expect, it } from "vitest";
import { WagonWheelModel } from "../../../src/wagon-wheel/model/WagonWheelModel.js";

/** Fractional part of an angle in units of the spacing, so lookalike orientations compare equal. */
function phase(angle: number, spacing: number): number {
  const turns = angle / spacing;
  return turns - Math.floor(turns);
}

describe("WagonWheelModel", () => {
  let model: WagonWheelModel;
  beforeEach(() => {
    model = new WagonWheelModel();
  });

  const set = (spokes: number, wheelRate: number, cameraRate: number) => {
    model.spokeCountProperty.value = spokes;
    model.wheelRateProperty.value = wheelRate;
    model.cameraRateProperty.value = cameraRate;
  };

  it("starts with a wheel that appears to turn slowly backward", () => {
    expect(model.apparentMotionProperty.value).toBe("backward");
    expect(model.apparentRateProperty.value).toBeCloseTo(-0.1, 10);
  });

  it("appears stopped when each frame advances a whole number of spacings", () => {
    set(8, 1.5, 12);
    expect(model.apparentMotionProperty.value).toBe("stopped");
    set(6, 2, 4);
    expect(model.apparentMotionProperty.value).toBe("stopped");
  });

  it("is ambiguous at half a spacing per frame", () => {
    set(4, 1.5, 12);
    expect(model.apparentMotionProperty.value).toBe("either");
  });

  it("moves forward when filmed fast enough", () => {
    set(4, 1, 30);
    expect(model.apparentMotionProperty.value).toBe("forward");
    expect(model.apparentRateProperty.value).toBeCloseTo(1, 10);
  });

  it("uses the full turn as the spacing when one spoke is marked", () => {
    set(8, 1.5, 12);
    model.markSpokeProperty.value = true;
    expect(model.apparentMotionProperty.value).toBe("forward");
    expect(model.apparentRateProperty.value).toBeCloseTo(1.5, 10);
  });

  it("reports an apparent turn that reproduces the next frame for every setting", () => {
    for (let spokes = 3; spokes <= 12; spokes++) {
      for (let k = 0; k <= 40; k++) {
        for (const cameraRate of [2, 7, 12, 24, 30]) {
          set(spokes, k * 0.05, cameraRate);
          const spacing = model.spacingProperty.value;
          const from = model.frameAngle(0);
          const truth = phase(model.frameAngle(1) + spacing / 4, spacing);
          const apparent = phase(from + model.apparentTurnPerFrameProperty.value + spacing / 4, spacing);
          const difference = Math.abs(truth - apparent);
          expect(Math.min(difference, 1 - difference)).toBeLessThan(1e-7);
          expect(Math.abs(model.apparentTurnPerFrameProperty.value)).toBeLessThanOrEqual(spacing / 2 + 1e-9);
        }
      }
    }
  });

  it("steps exactly one frame at a time in both directions", () => {
    for (const cameraRate of [7, 11, 13, 29]) {
      model.cameraRateProperty.value = cameraRate;
      for (let n = 1; n <= 100; n++) {
        model.stepFrames(1);
        expect(model.frameIndex).toBe(n);
      }
      for (let n = 99; n >= -20; n--) {
        model.stepFrames(-1);
        expect(model.frameIndex).toBe(n);
      }
    }
  });

  it("keeps the wheel's orientation when a rate changes", () => {
    model.timer.isPlayingProperty.value = true;
    model.step(0.333);
    const before = phase(model.wheelAngle, 1);
    model.wheelRateProperty.value = 0.5;
    expect(phase(model.wheelAngle, 1)).toBeCloseTo(before, 10);
    model.step(0.2);
    const later = phase(model.wheelAngle, 1);
    model.cameraRateProperty.value = 20;
    expect(phase(model.wheelAngle, 1)).toBeCloseTo(later, 10);
    expect(model.timer.timeProperty.value).toBe(0);
  });

  it("withdraws a submitted answer when the settings change", () => {
    for (const change of [
      () => model.spokeCountProperty.set(5),
      () => model.wheelRateProperty.set(0.3),
      () => model.cameraRateProperty.set(9),
      () => model.markSpokeProperty.set(true),
    ]) {
      model.check.submit();
      expect(model.check.submittedProperty.value).not.toBeNull();
      change();
      expect(model.check.submittedProperty.value).toBeNull();
    }
  });

  it("resets to the starting orientation", () => {
    model.timer.isPlayingProperty.value = true;
    model.step(0.7);
    set(5, 0.35, 9);
    model.step(0.4);
    model.showTurnProperty.value = true;
    model.reset();
    expect(model.wheelAngle).toBe(0);
    expect(model.frameIndex).toBe(0);
    expect(model.timer.isPlayingProperty.value).toBe(false);
    expect(model.showTurnProperty.value).toBe(false);
    // The rate used for the next orientation hand-over must be the default again.
    model.timer.advance(0.5);
    model.cameraRateProperty.value = 20;
    expect(model.wheelAngle).toBeCloseTo(0.7, 10);
  });
});
