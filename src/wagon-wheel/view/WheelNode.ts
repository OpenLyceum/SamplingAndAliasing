/**
 * WheelNode.ts
 *
 * A spoked wheel centered on its origin. Spoke 0 points up at zero angle and is
 * the one that can be painted.
 */

import { Multilink, type TReadOnlyProperty } from "scenerystack/axon";
import { Bounds2 } from "scenerystack/dot";
import { Shape } from "scenerystack/kite";
import { Circle, Node, Path } from "scenerystack/scenery";
import SamplingAndAliasingColors from "../../SamplingAndAliasingColors.js";

/** Spokes from the hub to the rim, for a wheel at zero angle. */
function spokesShape(radius: number, spokeCount: number, firstSpoke: number): Shape {
  const shape = new Shape();
  for (let i = firstSpoke; i < spokeCount; i++) {
    const angle = (2 * Math.PI * i) / spokeCount - Math.PI / 2;
    shape.moveTo(0, 0).lineTo(radius * Math.cos(angle), radius * Math.sin(angle));
  }
  return shape;
}

export class WheelNode extends Node {
  private readonly turningNode: Node;
  private readonly previousSpokes: Path;
  private readonly disposeWheelNode: () => void;

  public constructor(
    radius: number,
    spokeCountProperty: TReadOnlyProperty<number>,
    markSpokeProperty: TReadOnlyProperty<boolean>,
  ) {
    super();
    const lineWidth = Math.max(2, radius / 22);
    const spokes = new Path(null, { stroke: SamplingAndAliasingColors.wheelColorProperty, lineWidth });
    const paintedSpoke = new Path(null, {
      stroke: SamplingAndAliasingColors.paintedSpokeColorProperty,
      lineWidth: 2 * lineWidth,
    });
    this.previousSpokes = new Path(null, {
      stroke: SamplingAndAliasingColors.previousFrameColorProperty,
      lineWidth,
      visible: false,
    });
    this.turningNode = new Node({ children: [spokes, paintedSpoke] });
    this.children = [
      this.previousSpokes,
      this.turningNode,
      new Circle(radius, { stroke: SamplingAndAliasingColors.wheelColorProperty, lineWidth: 2 * lineWidth }),
      new Circle(radius / 9, { fill: SamplingAndAliasingColors.wheelColorProperty }),
    ];

    // The bounds of turning spokes change with the angle, which would shift any layout around the wheel.
    this.localBounds = new Bounds2(-radius, -radius, radius, radius);

    const multilink = Multilink.multilink([spokeCountProperty, markSpokeProperty], (spokeCount, marked) => {
      spokes.shape = spokesShape(radius, spokeCount, marked ? 1 : 0);
      paintedSpoke.shape = spokesShape(radius, 1, 0);
      paintedSpoke.visible = marked;
      this.previousSpokes.shape = spokesShape(radius, spokeCount, 0);
    });
    this.disposeWheelNode = () => multilink.dispose();
  }

  /** Turns the wheel to an orientation in revolutions, clockwise. */
  public setAngle(revolutions: number): void {
    this.turningNode.rotation = 2 * Math.PI * (revolutions - Math.floor(revolutions));
  }

  /** Shows faint spokes at an earlier orientation in revolutions, or hides them. */
  public setPreviousAngle(revolutions: number | null): void {
    this.previousSpokes.visible = revolutions !== null;
    if (revolutions !== null) {
      this.previousSpokes.rotation = 2 * Math.PI * (revolutions - Math.floor(revolutions));
    }
  }

  public override dispose(): void {
    this.disposeWheelNode();
    super.dispose();
  }
}
