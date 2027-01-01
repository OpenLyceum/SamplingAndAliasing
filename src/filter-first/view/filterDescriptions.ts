/**
 * filterDescriptions.ts
 *
 * Localized feedback on the prediction, shared by the panel and the spoken response.
 */

import { DerivedProperty, type TReadOnlyProperty } from "scenerystack/axon";
import { StringUtils } from "scenerystack/phetcommon";
import { formatSigned } from "../../common/view/formatSigned.js";
import { StringManager } from "../../i18n/StringManager.js";
import type { FilterFirstModel } from "../model/FilterFirstModel.js";

/** Feedback on the submitted prediction, or an empty string before checking. */
export function createVerdictProperty(model: FilterFirstModel): TReadOnlyProperty<string> {
  const strings = StringManager.getInstance().getFilterFirstStrings();
  const explanationProperty = new DerivedProperty(
    [
      model.betterOrderProperty,
      model.interferenceProperty,
      model.samplingRateProperty,
      model.sampleFirstProperty,
      strings.explainFilterFirstPatternStringProperty,
      strings.explainSampleFirstPatternStringProperty,
      strings.explainSamePatternStringProperty,
      strings.explainNoAliasStringProperty,
    ],
    (better, interference, rate, sampleFirst, filterFirstPattern, sampleFirstPattern, samePattern, noAlias) => {
      const values = { from: interference, to: formatSigned(sampleFirst.interference.frequency, 1) };
      return rate > 2 * interference
        ? noAlias
        : StringUtils.fillIn(
            { filterFirst: filterFirstPattern, sampleFirst: sampleFirstPattern, same: samePattern }[better],
            values,
          );
    },
  );
  return new DerivedProperty(
    [
      model.check.submittedProperty,
      model.betterOrderProperty,
      explanationProperty,
      strings.correctStringProperty,
      strings.incorrectStringProperty,
    ],
    (submitted, better, explanation, correct, incorrect) =>
      submitted === null ? "" : `${submitted === better ? correct : incorrect} ${explanation}`,
  );
}
