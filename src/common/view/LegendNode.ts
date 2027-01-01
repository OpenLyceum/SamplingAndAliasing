/**
 * LegendNode.ts
 *
 * A row of line or dot swatches with labels.
 */

import type { TReadOnlyProperty } from "scenerystack/axon";
import { Circle, HBox, Line, type Path, Text } from "scenerystack/scenery";
import SamplingAndAliasingColors from "../../SamplingAndAliasingColors.js";
import { FONTS } from "../../SamplingAndAliasingConstants.js";

export type LegendItem = {
  label: TReadOnlyProperty<string>;
  color: NonNullable<Path["fill"]>;
  symbol: "line" | "dashed" | "dot";
};

export class LegendNode extends HBox {
  public constructor(items: readonly LegendItem[], maxWidth: number) {
    super({
      spacing: 16,
      maxWidth,
      children: items.map(
        (item) =>
          new HBox({
            spacing: 6,
            children: [
              item.symbol === "dot"
                ? new Circle(4.5, { fill: item.color })
                : new Line(0, 0, 22, 0, {
                    stroke: item.color,
                    lineWidth: 3,
                    lineDash: item.symbol === "dashed" ? [5, 4] : [],
                  }),
              new Text(item.label, { font: FONTS.SMALL, fill: SamplingAndAliasingColors.textColorProperty }),
            ],
          }),
      ),
    });
  }
}
