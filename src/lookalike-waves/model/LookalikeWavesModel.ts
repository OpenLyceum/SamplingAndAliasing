/**
 * LookalikeWavesModel.ts
 *
 * Two cosines that both peak at t = 0, sampled at a first rate and, when the
 * student asks, at a second rate. All frequencies and rates are whole numbers of
 * hertz, so one second of samples is a complete comparison.
 */

import {
  createObservableArray,
  DerivedProperty,
  NumberProperty,
  type ObservableArray,
  Property,
} from "scenerystack/axon";
import type { TModel } from "scenerystack/joist";
import { cosineAt } from "../../common/model/aliasing.js";
import {
  FIRST_RATE_DEFAULT,
  SECOND_RATE_DEFAULT,
  WAVE_A_DEFAULT,
  WAVE_A_RANGE,
  WAVE_B_DEFAULT,
  WAVE_B_RANGE,
  WAVE_SAMPLING_RATE_RANGE,
  WAVE_TRIALS_CAPACITY,
} from "../../SamplingAndAliasingConstants.js";

/** Sample values closer than this are the same measurement. */
const SAMPLE_TOLERANCE = 1e-6;

/**
 * Outcome of sampling at the second rate. "sameWave" and "notLookalike" mean the
 * waves were not a lookalike pair at the first rate, so there was no puzzle to solve.
 */
type SecondSampleResult = "separated" | "stillAlike" | "sameWave" | "notLookalike";

export type WaveTrial = {
  readonly waveA: number;
  readonly waveB: number;
  readonly firstRate: number;
  readonly secondRate: number;
  readonly result: SecondSampleResult;
};

/** Number of the samples in one second, both ends included, where two unit cosines agree. @internal */
export function countMatchingSamples(frequencyA: number, frequencyB: number, samplingRate: number): number {
  let matches = 0;
  for (let n = 0; n <= samplingRate; n++) {
    const time = n / samplingRate;
    if (Math.abs(cosineAt(frequencyA, time) - cosineAt(frequencyB, time)) < SAMPLE_TOLERANCE) {
      matches++;
    }
  }
  return matches;
}

/** Whether every sample of the two cosines agrees. @internal */
export function samplesAgree(frequencyA: number, frequencyB: number, samplingRate: number): boolean {
  return countMatchingSamples(frequencyA, frequencyB, samplingRate) === samplingRate + 1;
}

export class LookalikeWavesModel implements TModel {
  public readonly waveAProperty = new NumberProperty(WAVE_A_DEFAULT, { range: WAVE_A_RANGE, numberType: "Integer" });
  public readonly waveBProperty = new NumberProperty(WAVE_B_DEFAULT, { range: WAVE_B_RANGE, numberType: "Integer" });
  public readonly firstRateProperty = new NumberProperty(FIRST_RATE_DEFAULT, {
    range: WAVE_SAMPLING_RATE_RANGE,
    numberType: "Integer",
  });
  public readonly secondRateProperty = new NumberProperty(SECOND_RATE_DEFAULT, {
    range: WAVE_SAMPLING_RATE_RANGE,
    numberType: "Integer",
  });

  /** How many of the first samples lie on both waves. */
  public readonly matchCountProperty = new DerivedProperty(
    [this.waveAProperty, this.waveBProperty, this.firstRateProperty],
    (waveA, waveB, rate) => countMatchingSamples(waveA, waveB, rate),
  );

  /** The latest second sampling, or null when none has been made with the current settings. */
  public readonly latestTrialProperty = new Property<WaveTrial | null>(null);

  /** Recent second samplings, oldest first. */
  public readonly trials: ObservableArray<WaveTrial> = createObservableArray<WaveTrial>();

  public constructor() {
    const withdraw = () => {
      this.latestTrialProperty.value = null;
    };
    this.waveAProperty.lazyLink(withdraw);
    this.waveBProperty.lazyLink(withdraw);
    this.firstRateProperty.lazyLink(withdraw);
    this.secondRateProperty.lazyLink(withdraw);
  }

  /** Samples both waves at the second rate and records what the comparison shows. */
  public sampleAgain(): WaveTrial {
    const waveA = this.waveAProperty.value;
    const waveB = this.waveBProperty.value;
    const firstRate = this.firstRateProperty.value;
    const secondRate = this.secondRateProperty.value;
    let result: SecondSampleResult;
    if (waveA === waveB) {
      result = "sameWave";
    } else if (!samplesAgree(waveA, waveB, firstRate)) {
      result = "notLookalike";
    } else {
      result = samplesAgree(waveA, waveB, secondRate) ? "stillAlike" : "separated";
    }
    const trial: WaveTrial = { waveA, waveB, firstRate, secondRate, result };
    // Only attempts at the actual puzzle belong in the record.
    if (result === "separated" || result === "stillAlike") {
      this.trials.push(trial);
      while (this.trials.length > WAVE_TRIALS_CAPACITY) {
        this.trials.shift();
      }
    }
    this.latestTrialProperty.value = trial;
    return trial;
  }

  public reset(): void {
    this.waveAProperty.reset();
    this.waveBProperty.reset();
    this.firstRateProperty.reset();
    this.secondRateProperty.reset();
    this.latestTrialProperty.reset();
    this.trials.clear();
  }

  public dispose(): void {
    this.trials.dispose();
    this.latestTrialProperty.dispose();
    this.matchCountProperty.dispose();
    this.secondRateProperty.dispose();
    this.firstRateProperty.dispose();
    this.waveBProperty.dispose();
    this.waveAProperty.dispose();
  }
}
