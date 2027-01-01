/**
 * MoireModel.ts
 *
 * Vertical stripes seen through a grid of parallel bars. Each pattern is
 * described by a spatial-frequency vector (lines per millimeter, perpendicular
 * to its lines), and the coarse bands are the difference of the two vectors.
 */

import { BooleanProperty, DerivedProperty, NumberProperty, Property, type TReadOnlyProperty } from "scenerystack/axon";
import { Vector2 } from "scenerystack/dot";
import type { TModel } from "scenerystack/joist";
import {
  BAND_ESTIMATE_DEFAULT,
  BAND_ESTIMATE_RANGE,
  BAND_ESTIMATE_TOLERANCE,
  GRID_ANGLE_DEFAULT,
  GRID_ANGLE_RANGE,
  GRID_SHIFT_RANGE,
  GRID_SPACING_DEFAULT,
  GRID_SPACING_RANGE,
  STRIPE_SPACING,
} from "../../SamplingAndAliasingConstants.js";

/** Frequency differences below this (lines per mm) are identical patterns with no bands. */
const ZERO_DIFFERENCE = 1e-9;

export type BandVerdict = "close" | "tooSmall" | "tooLarge" | "noBands" | "tooCoarse";

/**
 * Spatial-frequency difference between the stripes and a grid (lines per mm), with y downward
 * and a positive angle turning the grid clockwise on screen.
 */
function bandFrequency(gridSpacing: number, gridAngleDegrees: number): Vector2 {
  const angle = (gridAngleDegrees * Math.PI) / 180;
  const stripes = new Vector2(1 / STRIPE_SPACING, 0);
  return stripes.minus(Vector2.createPolar(1 / gridSpacing, angle));
}

export class MoireModel implements TModel {
  /** Distance between grid bars (mm). */
  public readonly gridSpacingProperty = new NumberProperty(GRID_SPACING_DEFAULT, { range: GRID_SPACING_RANGE });
  /** Tilt of the grid (degrees, clockwise). */
  public readonly gridAngleProperty = new NumberProperty(GRID_ANGLE_DEFAULT, { range: GRID_ANGLE_RANGE });
  /** Sideways shift of the grid as a fraction of its spacing. */
  public readonly gridShiftProperty = new NumberProperty(0, { range: GRID_SHIFT_RANGE });

  public readonly showGridProperty = new BooleanProperty(true);
  public readonly showBandLinesProperty = new BooleanProperty(false);

  /** The student's measurement of the distance between bright bands (mm). */
  public readonly estimateProperty = new NumberProperty(BAND_ESTIMATE_DEFAULT, { range: BAND_ESTIMATE_RANGE });

  public readonly bandFrequencyProperty: TReadOnlyProperty<Vector2>;
  /** Distance between neighboring bands, measured straight across them (mm); infinite for identical patterns. */
  public readonly bandSpacingProperty: TReadOnlyProperty<number>;

  /** The estimate submitted for the current settings, or null before checking. */
  public readonly submittedEstimateProperty = new Property<number | null>(null);

  public constructor() {
    this.bandFrequencyProperty = new DerivedProperty([this.gridSpacingProperty, this.gridAngleProperty], bandFrequency);
    this.bandSpacingProperty = new DerivedProperty([this.bandFrequencyProperty], (frequency) =>
      frequency.magnitude < ZERO_DIFFERENCE ? Number.POSITIVE_INFINITY : 1 / frequency.magnitude,
    );
    this.bandFrequencyProperty.lazyLink(() => {
      this.submittedEstimateProperty.value = null;
    });
  }

  /** Judges the submitted estimate, or returns null before one is submitted. */
  public get verdict(): BandVerdict | null {
    const estimate = this.submittedEstimateProperty.value;
    if (estimate === null) {
      return null;
    }
    const spacing = this.bandSpacingProperty.value;
    if (!Number.isFinite(spacing)) {
      return "noBands";
    }
    if (spacing > BAND_ESTIMATE_RANGE.max) {
      return "tooCoarse";
    }
    if (Math.abs(estimate - spacing) <= BAND_ESTIMATE_TOLERANCE * spacing) {
      return "close";
    }
    return estimate < spacing ? "tooSmall" : "tooLarge";
  }

  public checkEstimate(): void {
    this.submittedEstimateProperty.value = this.estimateProperty.value;
  }

  public reset(): void {
    this.gridSpacingProperty.reset();
    this.gridAngleProperty.reset();
    this.gridShiftProperty.reset();
    this.showGridProperty.reset();
    this.showBandLinesProperty.reset();
    this.estimateProperty.reset();
    this.submittedEstimateProperty.reset();
  }

  public dispose(): void {
    this.submittedEstimateProperty.dispose();
    this.bandSpacingProperty.dispose();
    this.bandFrequencyProperty.dispose();
    this.estimateProperty.dispose();
    this.showBandLinesProperty.dispose();
    this.showGridProperty.dispose();
    this.gridShiftProperty.dispose();
    this.gridAngleProperty.dispose();
    this.gridSpacingProperty.dispose();
  }
}
