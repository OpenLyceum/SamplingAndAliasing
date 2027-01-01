/**
 * SampledSignalNode.ts
 *
 * One second of a signal with its samples, over the wanted tone.
 */

import { DerivedProperty, Multilink, type TReadOnlyProperty } from "scenerystack/axon";
import { Range, Vector2 } from "scenerystack/dot";
import { Text } from "scenerystack/scenery";
import { cosineAt } from "../../common/model/aliasing.js";
import { ONE_SECOND_RANGE, SignalGraphNode } from "../../common/view/SignalGraphNode.js";
import { StringManager } from "../../i18n/StringManager.js";
import SamplingAndAliasingColors from "../../SamplingAndAliasingColors.js";
import { FONTS } from "../../SamplingAndAliasingConstants.js";
import { type FilterFirstModel, type Spectrum, signalAt } from "../model/FilterFirstModel.js";

const CURVE_POINTS = 900;

export class SampledSignalNode extends SignalGraphNode {
  public constructor(
    model: FilterFirstModel,
    title: TReadOnlyProperty<string>,
    spectrumProperty: TReadOnlyProperty<Spectrum>,
    shownProperty: TReadOnlyProperty<boolean>,
    width: number,
    height: number,
  ) {
    super({
      width,
      height,
      title,
      xAxisTitle: StringManager.getInstance().getCommonStrings().timeAxisStringProperty,
      xRange: ONE_SECOND_RANGE,
      xTickSpacing: 0.2,
      xDecimalPlaces: 1,
      yRange: new Range(-2.1, 2.1),
      yTickSpacing: 1,
    });
    const toneCurve = this.addCurve(SamplingAndAliasingColors.waveAColorProperty, 2, [6, 4]);
    const signalCurve = this.addCurve(SamplingAndAliasingColors.outputColorProperty, 1.5);
    const dots = this.addDots(SamplingAndAliasingColors.outputColorProperty, 3.5);
    const prompt = this.addContent(
      new Text(StringManager.getInstance().getFilterFirstStrings().hiddenStringProperty, {
        font: FONTS.LABEL,
        fill: SamplingAndAliasingColors.textColorProperty,
        maxWidth: width - 60,
        visibleProperty: DerivedProperty.not(shownProperty),
      }),
    );
    prompt.localBoundsProperty.link(() => {
      prompt.centerX = this.chartTransform.viewWidth / 2;
      prompt.centerY = this.chartTransform.viewHeight / 2;
    });

    model.toneProperty.link((tone) => {
      toneCurve.setDataSet(
        Array.from(
          { length: CURVE_POINTS + 1 },
          (_, i) => new Vector2(i / CURVE_POINTS, cosineAt(tone, i / CURVE_POINTS)),
        ),
      );
    });
    const sample = (spectrum: Spectrum, count: number) =>
      Array.from({ length: count + 1 }, (_, n) => new Vector2(n / count, signalAt(spectrum, n / count)));
    Multilink.multilink([spectrumProperty, model.samplingRateProperty], (spectrum, rate) => {
      signalCurve.setDataSet(sample(spectrum, CURVE_POINTS));
      dots.setDataSet(sample(spectrum, rate));
    });
    shownProperty.link((shown) => {
      toneCurve.visible = shown;
      signalCurve.visible = shown;
      dots.visible = shown;
    });
  }
}
