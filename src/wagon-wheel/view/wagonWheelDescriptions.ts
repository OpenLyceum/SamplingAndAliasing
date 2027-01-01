/**
 * wagonWheelDescriptions.ts
 *
 * Localized text built from the model state and shared by the panel, the spoken
 * responses and the screen summary.
 */

import { DerivedProperty, type TReadOnlyProperty } from "scenerystack/axon";
import { StringUtils } from "scenerystack/phetcommon";
import { formatSigned } from "../../common/view/formatSigned.js";
import { StringManager } from "../../i18n/StringManager.js";
import type { ApparentMotion, WagonWheelModel } from "../model/WagonWheelModel.js";

/** Decimal places that keep the smallest possible apparent turn and rate from rounding to zero. */
export const ANGLE_DECIMAL_PLACES = 2;
const RATE_DECIMAL_PLACES = 3;

/** The answer choice that describes each motion, e.g. "turn backward". */
export function motionLabels(): Record<ApparentMotion, TReadOnlyProperty<string>> {
  const strings = StringManager.getInstance().getWagonWheelStrings();
  return {
    forward: strings.forwardStringProperty,
    backward: strings.backwardStringProperty,
    stopped: strings.stoppedStringProperty,
    either: strings.eitherStringProperty,
  };
}

/** Feedback on the submitted answer, or an empty string before checking. */
export function createVerdictProperty(model: WagonWheelModel): TReadOnlyProperty<string> {
  const strings = StringManager.getInstance().getWagonWheelStrings();
  return new DerivedProperty(
    [
      model.check.submittedProperty,
      model.apparentMotionProperty,
      model.apparentRateProperty,
      model.apparentTurnPerFrameProperty,
      strings.correctStringProperty,
      strings.incorrectStringProperty,
      strings.explainForwardPatternStringProperty,
      strings.explainBackwardPatternStringProperty,
      strings.explainStoppedStringProperty,
      strings.explainEitherStringProperty,
    ],
    (submitted, motion, rate, turn, correct, incorrect, forward, backward, stopped, either) => {
      if (submitted === null) {
        return "";
      }
      const values = {
        angle: formatSigned(Math.abs(turn) * 360, ANGLE_DECIMAL_PLACES),
        rate: formatSigned(Math.abs(rate), RATE_DECIMAL_PLACES),
      };
      const explanation = {
        forward: StringUtils.fillIn(forward, values),
        backward: StringUtils.fillIn(backward, values),
        stopped,
        either,
      }[motion];
      return `${submitted === motion ? correct : incorrect} ${explanation}`;
    },
  );
}
