/**
 * SampledWavesNode.ts
 *
 * Waves A and B over one second with the samples each gives at one rate. Where
 * the waves agree, the smaller dot of B sits inside the dot of A.
 */

import { DerivedProperty, Multilink, PatternStringProperty, type TReadOnlyProperty } from "scenerystack/axon";
import { Range, Vector2 } from "scenerystack/dot";
import { Text } from "scenerystack/scenery";
import { cosineAt } from "../../common/model/aliasing.js";
import { ONE_SECOND_RANGE, SignalGraphNode } from "../../common/view/SignalGraphNode.js";
import { StringManager } from "../../i18n/StringManager.js";
import SamplingAndAliasingColors from "../../SamplingAndAliasingColors.js";
import { FONTS } from "../../SamplingAndAliasingConstants.js";
import type { LookalikeWavesModel } from "../model/LookalikeWavesModel.js";

const CURVE_POINTS = 900;

export class SampledWavesNode extends SignalGraphNode {
  public constructor(
    model: LookalikeWavesModel,
    title: TReadOnlyProperty<string>,
    rateProperty: TReadOnlyProperty<number>,
    /** Whether the samples have been taken. Until then the graph shows a prompt. */
    sampledProperty: TReadOnlyProperty<boolean>,
    showWaveAProperty: TReadOnlyProperty<boolean>,
    showWaveBProperty: TReadOnlyProperty<boolean>,
    width: number,
    height: number,
  ) {
    const strings = StringManager.getInstance().getLookalikeWavesStrings();
    super({
      width,
      height,
      title: new PatternStringProperty(strings.samplingTitlePatternStringProperty, { title, rate: rateProperty }),
      xAxisTitle: StringManager.getInstance().getCommonStrings().timeAxisStringProperty,
      xRange: ONE_SECOND_RANGE,
      xTickSpacing: 0.1,
      xDecimalPlaces: 1,
      yRange: new Range(-1.25, 1.25),
      yTickSpacing: 1,
    });
    const curveA = this.addCurve(SamplingAndAliasingColors.waveAColorProperty);
    const curveB = this.addCurve(SamplingAndAliasingColors.waveBColorProperty);
    const dotsA = this.addDots(SamplingAndAliasingColors.waveAColorProperty, 6.5);
    const dotsB = this.addDots(SamplingAndAliasingColors.waveBColorProperty, 3.5);
    const prompt = this.addContent(
      new Text(strings.notSampledStringProperty, {
        font: FONTS.LABEL,
        fill: SamplingAndAliasingColors.textColorProperty,
        maxWidth: width - 60,
        visibleProperty: DerivedProperty.not(sampledProperty),
      }),
    );
    prompt.localBoundsProperty.link(() => {
      prompt.centerX = this.chartTransform.viewWidth / 2;
      prompt.centerY = this.chartTransform.viewHeight / 2;
    });

    const sample = (frequency: number, count: number) =>
      Array.from({ length: count + 1 }, (_, n) => new Vector2(n / count, cosineAt(frequency, n / count)));
    Multilink.multilink([model.waveAProperty, rateProperty], (frequency, rate) => {
      curveA.setDataSet(sample(frequency, CURVE_POINTS));
      dotsA.setDataSet(sample(frequency, rate));
    });
    Multilink.multilink([model.waveBProperty, rateProperty], (frequency, rate) => {
      curveB.setDataSet(sample(frequency, CURVE_POINTS));
      dotsB.setDataSet(sample(frequency, rate));
    });
    Multilink.multilink([sampledProperty, showWaveAProperty, showWaveBProperty], (sampled, showA, showB) => {
      curveA.visible = sampled && showA;
      curveB.visible = sampled && showB;
      dotsA.visible = sampled;
      dotsB.visible = sampled;
    });
  }
}
