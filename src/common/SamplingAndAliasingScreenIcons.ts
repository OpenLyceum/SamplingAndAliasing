/**
 * SamplingAndAliasingScreenIcons.ts
 *
 * Programmatic home-screen / navigation-bar icons for each screen, drawn on the
 * standard 548 × 373 canvas with SamplingAndAliasingColors.
 */

import { Shape } from "scenerystack/kite";
import { Circle, Line, Node, Path, Rectangle } from "scenerystack/scenery";
import { ArrowNode } from "scenerystack/scenery-phet";
import { ScreenIcon } from "scenerystack/sim";
import SamplingAndAliasingColors from "../SamplingAndAliasingColors.js";

const W = 548;
const H = 373;

function iconFrom(...children: Node[]): ScreenIcon {
  const background = new Rectangle(0, 0, W, H, { fill: SamplingAndAliasingColors.backgroundColorProperty });
  return new ScreenIcon(new Node({ children: [background, ...children] }), {
    maxIconWidthProportion: 1,
    maxIconHeightProportion: 1,
    fill: SamplingAndAliasingColors.backgroundColorProperty,
  });
}

/** A cosine drawn across the icon, with the given number of cycles. */
function cosineShape(cycles: number, centerY: number, amplitude: number): Shape {
  const shape = new Shape();
  for (let i = 0; i <= 200; i++) {
    const x = 34 + (i / 200) * 480;
    const y = centerY - amplitude * Math.cos((2 * Math.PI * cycles * i) / 200);
    if (i === 0) {
      shape.moveTo(x, y);
    } else {
      shape.lineTo(x, y);
    }
  }
  return shape;
}

export function createWagonWheelIcon(): ScreenIcon {
  const spokes = new Shape();
  for (let i = 0; i < 8; i++) {
    const angle = (i * Math.PI) / 4 + 0.2;
    spokes.moveTo(274, 190).lineTo(274 + 112 * Math.cos(angle), 190 + 112 * Math.sin(angle));
  }
  const arrow = (color: typeof SamplingAndAliasingColors.trueTurnColorProperty, tailX: number, tipX: number) =>
    new ArrowNode(tailX, 36, tipX, 36, {
      headWidth: 40,
      headHeight: 32,
      tailWidth: 12,
      fill: color,
      stroke: null,
    });
  return iconFrom(
    new Path(spokes, { stroke: SamplingAndAliasingColors.wheelColorProperty, lineWidth: 9 }),
    new Circle(118, { x: 274, y: 190, stroke: SamplingAndAliasingColors.wheelColorProperty, lineWidth: 16 }),
    new Circle(20, { x: 274, y: 190, fill: SamplingAndAliasingColors.wheelColorProperty }),
    arrow(SamplingAndAliasingColors.trueTurnColorProperty, 300, 470),
    arrow(SamplingAndAliasingColors.apparentTurnColorProperty, 248, 178),
  );
}

export function createLookalikeWavesIcon(): ScreenIcon {
  // One and four cycles agree at every fifth of the way across.
  const dots = [0, 1, 2, 3, 4, 5].map(
    (n) =>
      new Circle(15, {
        x: 34 + n * 96,
        y: 186 - 120 * Math.cos((2 * Math.PI * n) / 5),
        fill: SamplingAndAliasingColors.textColorProperty,
      }),
  );
  return iconFrom(
    new Path(cosineShape(4, 186, 120), { stroke: SamplingAndAliasingColors.waveBColorProperty, lineWidth: 9 }),
    new Path(cosineShape(1, 186, 120), { stroke: SamplingAndAliasingColors.waveAColorProperty, lineWidth: 9 }),
    ...dots,
  );
}

export function createFilterFirstIcon(): ScreenIcon {
  const response = new Shape()
    .moveTo(50, 80)
    .lineTo(220, 80)
    .cubicCurveTo(300, 80, 290, 310, 400, 318)
    .lineTo(510, 320);
  const bar = (x: number, height: number, fill: typeof SamplingAndAliasingColors.waveAColorProperty) =>
    new Rectangle(x, 320 - height, 44, height, { fill });
  return iconFrom(
    bar(118, 210, SamplingAndAliasingColors.waveAColorProperty),
    bar(400, 150, SamplingAndAliasingColors.waveBColorProperty),
    new Path(response, { stroke: SamplingAndAliasingColors.filterGainColorProperty, lineWidth: 12 }),
    new Line(40, 322, 512, 322, { stroke: SamplingAndAliasingColors.textColorProperty, lineWidth: 6 }),
  );
}

export function createMoireIcon(): ScreenIcon {
  const lines = (spacing: number) => {
    const shape = new Shape();
    for (let x = -260; x <= 260; x += spacing) {
      shape.moveTo(x, -220).lineTo(x, 220);
    }
    return shape;
  };
  return iconFrom(
    new Node({
      clipArea: Shape.rect(24, 24, W - 48, H - 48),
      children: [
        new Rectangle(0, 0, W, H, { fill: SamplingAndAliasingColors.patchColorProperty }),
        new Path(lines(20), {
          x: W / 2,
          y: H / 2,
          stroke: SamplingAndAliasingColors.stripeColorProperty,
          lineWidth: 10,
        }),
        new Path(lines(20), {
          x: W / 2,
          y: H / 2,
          rotation: 0.14,
          stroke: SamplingAndAliasingColors.gridBarColorProperty,
          lineWidth: 10,
        }),
      ],
    }),
  );
}
