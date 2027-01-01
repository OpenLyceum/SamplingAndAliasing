/**
 * WagonWheelModel.ts
 *
 * A wheel turning at a steady rate, filmed by a camera that takes instantaneous
 * frames at a steady rate. Positive rotation is clockwise ("forward").
 *
 * Time is measured from the latest change of settings. The wheel keeps its
 * orientation across a change, and earlier frames are computed as though the
 * current settings had always applied, so the film strip is always full.
 */

import { BooleanProperty, DerivedProperty, NumberProperty, type TReadOnlyProperty } from "scenerystack/axon";
import type { TModel } from "scenerystack/joist";
import { TimeSpeed } from "scenerystack/scenery-phet";
import { foldSigned, isAtNyquist } from "../../common/model/aliasing.js";
import { ChoiceCheck } from "../../common/model/ChoiceCheck.js";
import { TimeModel } from "../../common/TimeModel.js";
import {
  CAMERA_RATE_DEFAULT,
  CAMERA_RATE_RANGE,
  SLOW_MOTION_FACTOR,
  SPOKE_COUNT_DEFAULT,
  SPOKE_COUNT_RANGE,
  WHEEL_RATE_DEFAULT,
  WHEEL_RATE_RANGE,
} from "../../SamplingAndAliasingConstants.js";

/** How the filmed wheel seems to turn. "either" means half a spacing per frame, which fits both ways. */
export type ApparentMotion = "forward" | "backward" | "stopped" | "either";

/** Guards the frame count against a time that lands just short of a frame by rounding. */
const FRAME_EPSILON = 1e-6;

export class WagonWheelModel implements TModel {
  public readonly timer = new TimeModel({
    timeSpeedMultipliers: new Map([
      [TimeSpeed.NORMAL, 1],
      [TimeSpeed.SLOW, SLOW_MOTION_FACTOR],
    ]),
  });

  public readonly spokeCountProperty = new NumberProperty(SPOKE_COUNT_DEFAULT, {
    range: SPOKE_COUNT_RANGE,
    numberType: "Integer",
  });
  /** Rotation rate of the wheel (revolutions per second). */
  public readonly wheelRateProperty = new NumberProperty(WHEEL_RATE_DEFAULT, { range: WHEEL_RATE_RANGE });
  /** Camera frame rate (frames per second). */
  public readonly cameraRateProperty = new NumberProperty(CAMERA_RATE_DEFAULT, {
    range: CAMERA_RATE_RANGE,
    numberType: "Integer",
  });
  /** One painted spoke makes the spokes distinguishable. */
  public readonly markSpokeProperty = new BooleanProperty(false);
  /** Whether the turn since the previous frame is drawn. */
  public readonly showTurnProperty = new BooleanProperty(false);

  /** Smallest turn that leaves the wheel looking the same (revolutions). */
  public readonly spacingProperty: TReadOnlyProperty<number>;
  /** True turn between frames (revolutions). */
  public readonly turnPerFrameProperty: TReadOnlyProperty<number>;
  /** Smallest turn that explains the change between frames (revolutions, signed). */
  public readonly apparentTurnPerFrameProperty: TReadOnlyProperty<number>;
  /** Rotation rate the video suggests (revolutions per second, signed). */
  public readonly apparentRateProperty: TReadOnlyProperty<number>;
  public readonly apparentMotionProperty: TReadOnlyProperty<ApparentMotion>;

  public readonly check = new ChoiceCheck<ApparentMotion>("forward");

  /** Wheel orientation at time zero (revolutions). */
  private startAngle = 0;
  /** Settings behind the current startAngle, needed to work out the angle when they change. */
  private previousWheelRate = WHEEL_RATE_DEFAULT;

  public constructor() {
    this.spacingProperty = new DerivedProperty([this.spokeCountProperty, this.markSpokeProperty], (spokes, marked) =>
      marked ? 1 : 1 / spokes,
    );
    this.turnPerFrameProperty = new DerivedProperty(
      [this.wheelRateProperty, this.cameraRateProperty],
      (wheelRate, cameraRate) => wheelRate / cameraRate,
    );
    // The pattern repeats `1 / spacing` times per turn, so it passes at wheelRate / spacing per second.
    this.apparentRateProperty = new DerivedProperty(
      [this.wheelRateProperty, this.cameraRateProperty, this.spacingProperty],
      (wheelRate, cameraRate, spacing) => foldSigned(wheelRate / spacing, cameraRate) * spacing,
    );
    this.apparentTurnPerFrameProperty = new DerivedProperty(
      [this.apparentRateProperty, this.cameraRateProperty],
      (apparentRate, cameraRate) => apparentRate / cameraRate,
    );
    this.apparentMotionProperty = new DerivedProperty(
      [this.wheelRateProperty, this.cameraRateProperty, this.spacingProperty],
      (wheelRate, cameraRate, spacing): ApparentMotion => {
        const passingRate = wheelRate / spacing;
        if (isAtNyquist(passingRate, cameraRate)) {
          return "either";
        }
        const folded = foldSigned(passingRate, cameraRate);
        return folded === 0 ? "stopped" : folded > 0 ? "forward" : "backward";
      },
    );

    this.wheelRateProperty.lazyLink((wheelRate) => {
      this.restartTake(this.previousWheelRate);
      this.previousWheelRate = wheelRate;
    });
    this.cameraRateProperty.lazyLink(() => this.restartTake(this.wheelRateProperty.value));
    this.spokeCountProperty.lazyLink(() => this.check.clear());
    this.markSpokeProperty.lazyLink(() => this.check.clear());
  }

  /** Number of the latest frame; negative after stepping back past the start. */
  public get frameIndex(): number {
    return Math.floor(this.timer.timeProperty.value * this.cameraRateProperty.value + FRAME_EPSILON);
  }

  /** Orientation of the real wheel now (revolutions). */
  public get wheelAngle(): number {
    return this.startAngle + this.wheelRateProperty.value * this.timer.timeProperty.value;
  }

  /** Orientation of the wheel in a given frame (revolutions). */
  public frameAngle(index: number): number {
    return this.startAngle + this.wheelRateProperty.value * (index / this.cameraRateProperty.value);
  }

  /** Moves the clock to the instant of another frame, counted from the latest one. */
  public stepFrames(count: number): void {
    this.timer.timeProperty.value = (this.frameIndex + count) / this.cameraRateProperty.value;
  }

  public step(dt: number): void {
    this.timer.step(dt);
  }

  public reset(): void {
    this.spokeCountProperty.reset();
    this.wheelRateProperty.reset();
    this.cameraRateProperty.reset();
    this.markSpokeProperty.reset();
    this.showTurnProperty.reset();
    this.check.reset();
    this.startAngle = 0;
    this.timer.reset();
  }

  public dispose(): void {
    this.apparentMotionProperty.dispose();
    this.apparentTurnPerFrameProperty.dispose();
    this.apparentRateProperty.dispose();
    this.turnPerFrameProperty.dispose();
    this.spacingProperty.dispose();
    this.check.dispose();
    this.showTurnProperty.dispose();
    this.markSpokeProperty.dispose();
    this.cameraRateProperty.dispose();
    this.wheelRateProperty.dispose();
    this.spokeCountProperty.dispose();
    this.timer.dispose();
  }

  /** Restarts the clock without turning the wheel, using the rate that applied until now. */
  private restartTake(wheelRateUntilNow: number): void {
    const angle = this.startAngle + wheelRateUntilNow * this.timer.timeProperty.value;
    this.startAngle = angle - Math.floor(angle);
    this.timer.timeProperty.value = 0;
    this.check.clear();
  }
}
