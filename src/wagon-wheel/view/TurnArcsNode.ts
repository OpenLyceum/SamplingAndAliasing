/**
 * TurnArcsNode.ts
 *
 * Two arcs outside the rim, both starting where a spoke was in the previous
 * frame: the turn the wheel really made, and the smallest turn that fits.
 */

import { Bounds2 } from "scenerystack/dot";
import { Shape } from "scenerystack/kite";
import { Node, Path } from "scenerystack/scenery";
import { ArrowNode } from "scenerystack/scenery-phet";
import SamplingAndAliasingColors from "../../SamplingAndAliasingColors.js";

/** Turns smaller than this (revolutions) are drawn as no arc. */
const MIN_TURN = 1e-6;
/** A full circle would vanish, so longer arcs stop just short of it. */
const MAX_TURN = 0.995;
const ARROW_LENGTH = 9;

/** An arc with an arrowhead at its end. */
class ArcArrow extends Node {
  private readonly radius: number;
  private readonly arc: Path;
  private readonly head: ArrowNode;

  public constructor(radius: number, color: typeof SamplingAndAliasingColors.trueTurnColorProperty) {
    super();
    this.radius = radius;
    this.arc = new Path(null, { stroke: color, lineWidth: 3 });
    this.head = new ArrowNode(0, 0, ARROW_LENGTH, 0, {
      headWidth: 11,
      headHeight: ARROW_LENGTH,
      tailWidth: 1,
      fill: color,
      stroke: null,
    });
    this.children = [this.arc, this.head];
  }

  public update(start: number, turn: number): void {
    this.visible = Math.abs(turn) > MIN_TURN;
    if (!this.visible) {
      return;
    }
    const drawn = Math.sign(turn) * Math.min(Math.abs(turn), MAX_TURN);
    const startAngle = 2 * Math.PI * (start - Math.floor(start)) - Math.PI / 2;
    const endAngle = startAngle + 2 * Math.PI * drawn;
    this.arc.shape = new Shape().arc(0, 0, this.radius, startAngle, endAngle, turn < 0);
    // Aim the head along the tangent, with its tip on the end of the arc.
    const heading = endAngle + (Math.sign(turn) * Math.PI) / 2;
    this.head.rotation = heading;
    this.head.x = this.radius * Math.cos(endAngle) - ARROW_LENGTH * Math.cos(heading);
    this.head.y = this.radius * Math.sin(endAngle) - ARROW_LENGTH * Math.sin(heading);
  }
}

export class TurnArcsNode extends Node {
  private readonly trueArc: ArcArrow;
  private readonly apparentArc: ArcArrow;

  public constructor(wheelRadius: number) {
    super();
    this.apparentArc = new ArcArrow(wheelRadius + 12, SamplingAndAliasingColors.apparentTurnColorProperty);
    this.trueArc = new ArcArrow(wheelRadius + 24, SamplingAndAliasingColors.trueTurnColorProperty);
    this.children = [this.trueArc, this.apparentArc];
    // Fixed bounds, so that a growing arc does not shift the layout around the wheel.
    this.localBounds = new Bounds2(-wheelRadius, -wheelRadius, wheelRadius, wheelRadius);
  }

  /** All arguments in revolutions, clockwise. */
  public update(start: number, trueTurn: number, apparentTurn: number): void {
    this.trueArc.update(start, trueTurn);
    this.apparentArc.update(start, apparentTurn);
  }
}
