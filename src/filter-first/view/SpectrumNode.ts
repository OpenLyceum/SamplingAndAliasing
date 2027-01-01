/**
 * SpectrumNode.ts
 *
 * Amplitudes of the tone and the interference against frequency, with the
 * filter's gain curve and a line at half the sampling rate.
 */

import { Multilink, type TReadOnlyProperty } from "scenerystack/axon";
import { BarPlot } from "scenerystack/bamboo";
import { Range, Vector2 } from "scenerystack/dot";
import { SignalGraphNode } from "../../common/view/SignalGraphNode.js";
import { StringManager } from "../../i18n/StringManager.js";
import SamplingAndAliasingColors from "../../SamplingAndAliasingColors.js";
import { type FilterFirstModel, lowPassGain, type Spectrum } from "../model/FilterFirstModel.js";

const MAX_FREQUENCY = 66;
const GAIN_POINTS = 132;

export class SpectrumNode extends SignalGraphNode {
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
      xAxisTitle: StringManager.getInstance().getCommonStrings().frequencyAxisStringProperty,
      xRange: new Range(-2, MAX_FREQUENCY),
      xTickSpacing: 10,
      xDecimalPlaces: 0,
      yRange: new Range(0, 1.1),
      yTickSpacing: 1,
    });
    // The interference bar is narrower, so both show when they share a frequency.
    const toneBar = this.addContent(
      new BarPlot(this.chartTransform, [], {
        barWidth: 10,
        pointToPaintableFields: () => ({ fill: SamplingAndAliasingColors.waveAColorProperty }),
      }),
    );
    const interferenceBar = this.addContent(
      new BarPlot(this.chartTransform, [], {
        barWidth: 5,
        pointToPaintableFields: () => ({ fill: SamplingAndAliasingColors.waveBColorProperty }),
      }),
    );
    const gainCurve = this.addCurve(SamplingAndAliasingColors.filterGainColorProperty, 2);
    const halfRateLine = this.addCurve(SamplingAndAliasingColors.textColorProperty, 1.5, [5, 4]);

    spectrumProperty.link(({ tone, interference }) => {
      toneBar.setDataSet([new Vector2(tone.frequency, tone.amplitude)]);
      interferenceBar.setDataSet([new Vector2(interference.frequency, interference.amplitude)]);
    });
    model.cutoffProperty.link((cutoff) => {
      gainCurve.setDataSet(
        Array.from({ length: GAIN_POINTS + 1 }, (_, i) => {
          const frequency = (i / GAIN_POINTS) * MAX_FREQUENCY;
          return new Vector2(frequency, lowPassGain(frequency, cutoff));
        }),
      );
    });
    model.samplingRateProperty.link((rate) => {
      halfRateLine.setDataSet([new Vector2(rate / 2, 0), new Vector2(rate / 2, 2)]);
    });
    Multilink.multilink([shownProperty], (shown) => {
      toneBar.visible = shown;
      interferenceBar.visible = shown;
    });
  }
}
