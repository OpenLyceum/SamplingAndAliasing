/**
 * lookalikeDescriptions.ts
 *
 * Localized text about the two samplings, shared by the panel, the spoken
 * responses and the screen summary.
 */

import { DerivedProperty, type TReadOnlyProperty } from "scenerystack/axon";
import { StringUtils } from "scenerystack/phetcommon";
import { StringManager } from "../../i18n/StringManager.js";
import type { LookalikeWavesModel } from "../model/LookalikeWavesModel.js";

/** How well wave B fits the first samples. */
export function createMatchProperty(model: LookalikeWavesModel): TReadOnlyProperty<string> {
  const strings = StringManager.getInstance().getLookalikeWavesStrings();
  return new DerivedProperty(
    [
      model.waveAProperty,
      model.waveBProperty,
      model.firstRateProperty,
      model.matchCountProperty,
      strings.sameFrequencyStringProperty,
      strings.matchPatternStringProperty,
      strings.matchAllPatternStringProperty,
    ],
    (waveA, waveB, rate, count, sameFrequency, matchPattern, matchAllPattern) => {
      const total = rate + 1;
      return waveA === waveB
        ? sameFrequency
        : StringUtils.fillIn(count === total ? matchAllPattern : matchPattern, { count, total });
    },
  );
}

/** What the second sampling showed, or an empty string before it is taken. */
export function createSecondResultProperty(model: LookalikeWavesModel): TReadOnlyProperty<string> {
  const strings = StringManager.getInstance().getLookalikeWavesStrings();
  return new DerivedProperty(
    [
      model.latestTrialProperty,
      strings.sameFrequencyStringProperty,
      strings.notLookalikeStringProperty,
      strings.separatedPatternStringProperty,
      strings.stillAlikePatternStringProperty,
    ],
    (trial, sameWave, notLookalike, separatedPattern, stillAlikePattern) => {
      if (trial === null) {
        return "";
      }
      const values = { rate: trial.secondRate };
      return {
        sameWave,
        notLookalike,
        separated: StringUtils.fillIn(separatedPattern, values),
        stillAlike: StringUtils.fillIn(stillAlikePattern, values),
      }[trial.result];
    },
  );
}
