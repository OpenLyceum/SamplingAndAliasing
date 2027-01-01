/**
 * SignalGraphNode.ts
 *
 * A titled graph frame with grid, tick labels and axis title. Screens add their
 * own curves, dots and lines, which are clipped to the frame.
 */

import type { TReadOnlyProperty } from "scenerystack/axon";
import { ChartRectangle, ChartTransform, GridLineSet, LinePlot, ScatterPlot, TickLabelSet } from "scenerystack/bamboo";
import { Range, toFixed } from "scenerystack/dot";
import { Shape } from "scenerystack/kite";
import { Orientation } from "scenerystack/phet-core";
import { Node, type Path, Text } from "scenerystack/scenery";
import SamplingAndAliasingColors from "../../SamplingAndAliasingColors.js";
import { FONTS } from "../../SamplingAndAliasingConstants.js";

const LEFT_GUTTER = 26;
const TOP_GUTTER = 22;
const BOTTOM_GUTTER = 32;

type Color = NonNullable<Path["fill"]>;

export type SignalGraphOptions = {
  /** Overall size, including title and labels. */
  width: number;
  height: number;
  title: TReadOnlyProperty<string>;
  xAxisTitle: TReadOnlyProperty<string>;
  xRange: Range;
  xTickSpacing: number;
  xDecimalPlaces: number;
  yRange: Range;
  yTickSpacing: number;
};

export class SignalGraphNode extends Node {
  /** Converts graph coordinates to view coordinates inside the frame. */
  public readonly chartTransform: ChartTransform;

  /** Holds everything drawn inside the frame. */
  private readonly contentNode: Node;

  public constructor(options: SignalGraphOptions) {
    super();
    const plotWidth = options.width - LEFT_GUTTER;
    const plotHeight = options.height - TOP_GUTTER - BOTTOM_GUTTER;
    this.chartTransform = new ChartTransform({
      viewWidth: plotWidth,
      viewHeight: plotHeight,
      modelXRange: options.xRange,
      modelYRange: options.yRange,
    });
    const grid = { stroke: SamplingAndAliasingColors.graphGridColorProperty };
    const tickLabel = (decimalPlaces: number) => ({
      edge: "min" as const,
      createLabel: (value: number) =>
        new Text(toFixed(value, decimalPlaces).replace("-", "\u2212"), {
          font: FONTS.SMALL,
          fill: SamplingAndAliasingColors.textColorProperty,
        }),
    });
    this.contentNode = new Node({ clipArea: Shape.rect(0, 0, plotWidth, plotHeight) });
    const plotArea = new Node({
      x: LEFT_GUTTER,
      y: TOP_GUTTER,
      children: [
        new ChartRectangle(this.chartTransform, { fill: SamplingAndAliasingColors.graphBackgroundColorProperty }),
        new GridLineSet(this.chartTransform, Orientation.HORIZONTAL, options.xTickSpacing, grid),
        new GridLineSet(this.chartTransform, Orientation.VERTICAL, options.yTickSpacing, grid),
        this.contentNode,
        new ChartRectangle(this.chartTransform, { stroke: SamplingAndAliasingColors.graphAxisColorProperty }),
        new TickLabelSet(
          this.chartTransform,
          Orientation.HORIZONTAL,
          options.xTickSpacing,
          tickLabel(options.xDecimalPlaces),
        ),
        new TickLabelSet(this.chartTransform, Orientation.VERTICAL, options.yTickSpacing, tickLabel(0)),
      ],
    });
    const title = new Text(options.title, {
      font: FONTS.TITLE,
      fill: SamplingAndAliasingColors.textColorProperty,
      maxWidth: plotWidth,
      left: LEFT_GUTTER,
      top: 0,
    });
    const xTitle = new Text(options.xAxisTitle, {
      font: FONTS.SMALL,
      fill: SamplingAndAliasingColors.textColorProperty,
      maxWidth: plotWidth,
    });
    xTitle.localBoundsProperty.link(() => {
      xTitle.centerX = LEFT_GUTTER + plotWidth / 2;
      xTitle.bottom = options.height;
    });
    this.children = [plotArea, title, xTitle];
  }

  /** Adds a node, positioned with chartTransform, to the clipped area. */
  public addContent<T extends Node>(node: T): T {
    this.contentNode.addChild(node);
    return node;
  }

  public addCurve(stroke: Color, lineWidth = 2, lineDash: number[] = []): LinePlot {
    return this.addContent(new LinePlot(this.chartTransform, [], { stroke, lineWidth, lineDash }));
  }

  public addDots(fill: Color, radius: number): ScatterPlot {
    return this.addContent(
      new ScatterPlot(this.chartTransform, [], {
        fill,
        radius,
        stroke: SamplingAndAliasingColors.sampleStrokeColorProperty,
        lineWidth: 1,
      }),
    );
  }
}

/** Range of one second of signal, with room for the samples at both ends. */
export const ONE_SECOND_RANGE = new Range(-0.01, 1.01);
