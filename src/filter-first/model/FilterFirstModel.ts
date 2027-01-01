/**
 * FilterFirstModel.ts
 *
 * A wanted tone plus high-frequency interference, processed in two orders with
 * the same low-pass response: filter then sample, and sample then filter. Each
 * signal is a sum of cosines, so every stage is worked out in closed form and no
 * "continuous" signal is ever stood in for by a finely sampled array.
 */

import { BooleanProperty, DerivedProperty, NumberProperty, type TReadOnlyProperty } from "scenerystack/axon";
import type { TModel } from "scenerystack/joist";
import { cosineAt, foldedFrequency } from "../../common/model/aliasing.js";
import { ChoiceCheck } from "../../common/model/ChoiceCheck.js";
import {
  CUTOFF_DEFAULT,
  CUTOFF_RANGE,
  FILTER_ORDER,
  FILTER_RATE_DEFAULT,
  FILTER_RATE_RANGE,
  INTERFERENCE_AMPLITUDE_DEFAULT,
  INTERFERENCE_AMPLITUDE_RANGE,
  INTERFERENCE_DEFAULT,
  INTERFERENCE_RANGE,
  SAME_ERROR_TOLERANCE,
  TONE_DEFAULT,
  TONE_RANGE,
} from "../../SamplingAndAliasingConstants.js";

/** One cosine in a signal, peaking at t = 0. */
type Component = { readonly frequency: number; readonly amplitude: number };

/** What becomes of the tone and the interference in one processing order. */
export type Spectrum = { readonly tone: Component; readonly interference: Component };

export type BetterOrder = "filterFirst" | "sampleFirst" | "same";

/** Fraction of a cosine's amplitude that passes a Butterworth low-pass filter. */
export function lowPassGain(frequency: number, cutoff: number): number {
  return 1 / Math.sqrt(1 + (frequency / cutoff) ** (2 * FILTER_ORDER));
}

/** Value of the signal described by a spectrum. */
export function signalAt(spectrum: Spectrum, time: number): number {
  return (
    spectrum.tone.amplitude * cosineAt(spectrum.tone.frequency, time) +
    spectrum.interference.amplitude * cosineAt(spectrum.interference.frequency, time)
  );
}

/** Root-mean-square difference between an output and the wanted unit tone, over one second of samples. */
function rmsError(output: Spectrum, toneFrequency: number, samplingRate: number): number {
  let sum = 0;
  for (let n = 0; n < samplingRate; n++) {
    const time = n / samplingRate;
    sum += (signalAt(output, time) - cosineAt(toneFrequency, time)) ** 2;
  }
  return Math.sqrt(sum / samplingRate);
}

export class FilterFirstModel implements TModel {
  /** Frequency of the wanted tone (Hz); its amplitude is 1. */
  public readonly toneProperty = new NumberProperty(TONE_DEFAULT, { range: TONE_RANGE, numberType: "Integer" });
  public readonly interferenceProperty = new NumberProperty(INTERFERENCE_DEFAULT, {
    range: INTERFERENCE_RANGE,
    numberType: "Integer",
  });
  public readonly interferenceAmplitudeProperty = new NumberProperty(INTERFERENCE_AMPLITUDE_DEFAULT, {
    range: INTERFERENCE_AMPLITUDE_RANGE,
  });
  public readonly samplingRateProperty = new NumberProperty(FILTER_RATE_DEFAULT, {
    range: FILTER_RATE_RANGE,
    numberType: "Integer",
  });
  public readonly cutoffProperty = new NumberProperty(CUTOFF_DEFAULT, { range: CUTOFF_RANGE, numberType: "Integer" });

  /** Whether the two outputs are revealed. */
  public readonly showOutputsProperty = new BooleanProperty(false);

  public readonly inputProperty: TReadOnlyProperty<Spectrum>;
  public readonly filterFirstProperty: TReadOnlyProperty<Spectrum>;
  public readonly sampleFirstProperty: TReadOnlyProperty<Spectrum>;
  public readonly filterFirstErrorProperty: TReadOnlyProperty<number>;
  public readonly sampleFirstErrorProperty: TReadOnlyProperty<number>;
  public readonly betterOrderProperty: TReadOnlyProperty<BetterOrder>;

  public readonly check = new ChoiceCheck<BetterOrder>("same");

  public constructor() {
    this.inputProperty = new DerivedProperty(
      [this.toneProperty, this.interferenceProperty, this.interferenceAmplitudeProperty],
      (tone, interference, amplitude): Spectrum => ({
        tone: { frequency: tone, amplitude: 1 },
        interference: { frequency: interference, amplitude },
      }),
    );
    // Filter first: the gain acts at the true frequency, and sampling then folds what is left.
    this.filterFirstProperty = new DerivedProperty(
      [this.inputProperty, this.samplingRateProperty, this.cutoffProperty],
      (input, rate, cutoff): Spectrum => {
        const process = ({ frequency, amplitude }: Component): Component => ({
          frequency: foldedFrequency(frequency, rate),
          amplitude: amplitude * lowPassGain(frequency, cutoff),
        });
        return { tone: process(input.tone), interference: process(input.interference) };
      },
    );
    // Sample first: folding happens at full strength, and the gain acts at the folded frequency.
    this.sampleFirstProperty = new DerivedProperty(
      [this.inputProperty, this.samplingRateProperty, this.cutoffProperty],
      (input, rate, cutoff): Spectrum => {
        const process = ({ frequency, amplitude }: Component): Component => {
          const folded = foldedFrequency(frequency, rate);
          return { frequency: folded, amplitude: amplitude * lowPassGain(folded, cutoff) };
        };
        return { tone: process(input.tone), interference: process(input.interference) };
      },
    );
    this.filterFirstErrorProperty = new DerivedProperty(
      [this.filterFirstProperty, this.toneProperty, this.samplingRateProperty],
      rmsError,
    );
    this.sampleFirstErrorProperty = new DerivedProperty(
      [this.sampleFirstProperty, this.toneProperty, this.samplingRateProperty],
      rmsError,
    );
    this.betterOrderProperty = new DerivedProperty(
      [this.filterFirstErrorProperty, this.sampleFirstErrorProperty],
      (filterFirst, sampleFirst): BetterOrder =>
        Math.abs(filterFirst - sampleFirst) < SAME_ERROR_TOLERANCE
          ? "same"
          : filterFirst < sampleFirst
            ? "filterFirst"
            : "sampleFirst",
    );

    const clear = () => this.check.clear();
    this.inputProperty.lazyLink(clear);
    this.samplingRateProperty.lazyLink(clear);
    this.cutoffProperty.lazyLink(clear);
  }

  /** Submits the prediction and reveals the outputs it is judged against. */
  public submitPrediction(): void {
    this.check.submit();
    this.showOutputsProperty.value = true;
  }

  public reset(): void {
    this.toneProperty.reset();
    this.interferenceProperty.reset();
    this.interferenceAmplitudeProperty.reset();
    this.samplingRateProperty.reset();
    this.cutoffProperty.reset();
    this.showOutputsProperty.reset();
    this.check.reset();
  }

  public dispose(): void {
    this.betterOrderProperty.dispose();
    this.sampleFirstErrorProperty.dispose();
    this.filterFirstErrorProperty.dispose();
    this.sampleFirstProperty.dispose();
    this.filterFirstProperty.dispose();
    this.inputProperty.dispose();
    this.check.dispose();
    this.showOutputsProperty.dispose();
    this.cutoffProperty.dispose();
    this.samplingRateProperty.dispose();
    this.interferenceAmplitudeProperty.dispose();
    this.interferenceProperty.dispose();
    this.toneProperty.dispose();
  }
}
