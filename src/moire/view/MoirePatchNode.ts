/**
 * MoirePatchNode.ts
 *
 * The stripes, the grid over them, the optional band lines, and rulers along the
 * left and bottom edges. Pattern coordinates are millimeters from the center of
 * the patch, which is also the point the grid turns about.
 */

import { Multilink } from "scenerystack/axon";
import { Vector2 } from "scenerystack/dot";
import { Shape } from "scenerystack/kite";
import { Node, Path, Rectangle, Text } from "scenerystack/scenery";
import SamplingAndAliasingColors from "../../SamplingAndAliasingColors.js";
import { FONTS, PATCH_HEIGHT, PATCH_SCALE, PATCH_WIDTH, STRIPE_SPACING } from "../../SamplingAndAliasingConstants.js";
import type { MoireModel } from "../model/MoireModel.js";

const WIDTH = PATCH_WIDTH * PATCH_SCALE;
const HEIGHT = PATCH_HEIGHT * PATCH_SCALE;
/** Lines this long and this far out (mm) cover the patch at any tilt. */
const REACH = Math.hypot(PATCH_WIDTH, PATCH_HEIGHT) / 2 + 2;
const RULER_THICKNESS = 26;

/**
 * Parallel lines perpendicular to a spatial-frequency vector (lines per mm), at the points r
 * where frequency · r = m + phase for every whole number m.
 */
function linesShape(frequency: Vector2, phase: number): Shape {
  const shape = new Shape();
  const magnitude = frequency.magnitude;
  const normal = frequency.normalized();
  const along = normal.perpendicular.timesScalar(REACH);
  const count = Math.ceil(REACH * magnitude) + 1;
  for (let m = -count; m <= count; m++) {
    const middle = normal.timesScalar((m + phase) / magnitude);
    shape.moveToPoint(middle.minus(along).timesScalar(PATCH_SCALE));
    shape.lineToPoint(middle.plus(along).timesScalar(PATCH_SCALE));
  }
  return shape;
}

/** Ticks every millimeter with a number every ten, along a horizontal or vertical edge. */
function createRuler(lengthInMillimeters: number, vertical: boolean): Node {
  const ticks = new Shape();
  const labels: Node[] = [];
  for (let mm = 0; mm <= lengthInMillimeters; mm++) {
    const position = mm * PATCH_SCALE;
    const tickLength = mm % 10 === 0 ? 10 : mm % 5 === 0 ? 7 : 4;
    if (vertical) {
      ticks.moveTo(0, position).lineTo(-tickLength, position);
    } else {
      ticks.moveTo(position, 0).lineTo(position, tickLength);
    }
    if (mm % 10 === 0) {
      const label = new Text(`${mm}`, { font: FONTS.SMALL, fill: SamplingAndAliasingColors.textColorProperty });
      if (vertical) {
        label.right = -12;
        label.centerY = Math.max(position, label.height / 2);
      } else {
        label.centerX = position;
        label.top = 11;
      }
      labels.push(label);
    }
  }
  return new Node({
    children: [new Path(ticks, { stroke: SamplingAndAliasingColors.textColorProperty }), ...labels],
  });
}

export class MoirePatchNode extends Node {
  private readonly disposeMoirePatchNode: () => void;

  public constructor(model: MoireModel) {
    super();
    const stripes = new Path(linesShape(new Vector2(1 / STRIPE_SPACING, 0), 0), {
      stroke: SamplingAndAliasingColors.stripeColorProperty,
      lineWidth: (STRIPE_SPACING * PATCH_SCALE) / 2,
    });
    const gridBars = new Path(null, { stroke: SamplingAndAliasingColors.gridBarColorProperty });
    const bandLines = new Path(null, {
      stroke: SamplingAndAliasingColors.bandLineColorProperty,
      lineWidth: 3,
      lineDash: [12, 8],
    });
    const pattern = new Node({ x: WIDTH / 2, y: HEIGHT / 2, children: [stripes, gridBars, bandLines] });
    const patch = new Node({
      x: RULER_THICKNESS,
      clipArea: Shape.rect(0, 0, WIDTH, HEIGHT),
      children: [new Rectangle(0, 0, WIDTH, HEIGHT, { fill: SamplingAndAliasingColors.patchColorProperty }), pattern],
    });
    const leftRuler = createRuler(PATCH_HEIGHT, true);
    leftRuler.x = RULER_THICKNESS;
    const bottomRuler = createRuler(PATCH_WIDTH, false);
    bottomRuler.x = RULER_THICKNESS;
    bottomRuler.y = HEIGHT;
    this.children = [patch, leftRuler, bottomRuler];

    const gridMultilink = Multilink.multilink(
      [model.gridSpacingProperty, model.gridAngleProperty, model.gridShiftProperty],
      (spacing, angle, shift) => {
        gridBars.shape = linesShape(Vector2.createPolar(1 / spacing, (angle * Math.PI) / 180), shift);
        gridBars.lineWidth = (spacing * PATCH_SCALE) / 2;
      },
    );
    // Bars cover stripes, leaving the most light, where the two phases differ by a whole number:
    // k₁·r − (k₂·r − shift) = m, so the bands lie at Δk·r = m − shift.
    const bandMultilink = Multilink.multilink(
      [model.bandFrequencyProperty, model.bandSpacingProperty, model.gridShiftProperty],
      (frequency, spacing, shift) => {
        bandLines.shape = Number.isFinite(spacing) ? linesShape(frequency, -shift) : null;
      },
    );
    const visibilityMultilink = Multilink.multilink(
      [model.showGridProperty, model.showBandLinesProperty],
      (showGrid, showBandLines) => {
        gridBars.visible = showGrid;
        bandLines.visible = showGrid && showBandLines;
      },
    );
    this.disposeMoirePatchNode = () => {
      visibilityMultilink.dispose();
      bandMultilink.dispose();
      gridMultilink.dispose();
    };
  }

  public override dispose(): void {
    this.disposeMoirePatchNode();
    super.dispose();
  }
}
