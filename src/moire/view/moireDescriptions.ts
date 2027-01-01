/**
 * moireDescriptions.ts
 *
 * Localized text about the bands, shared by the panel, the spoken response and
 * the screen summary.
 */

import { DerivedProperty, type TReadOnlyProperty } from "scenerystack/axon";
import { StringUtils } from "scenerystack/phetcommon";
import { formatSigned } from "../../common/view/formatSigned.js";
import { StringManager } from "../../i18n/StringManager.js";
import { PATCH_HEIGHT, PATCH_WIDTH } from "../../SamplingAndAliasingConstants.js";
import type { MoireModel } from "../model/MoireModel.js";

/** Feedback on the submitted measurement, or an empty string before checking. */
export function createVerdictProperty(model: MoireModel): TReadOnlyProperty<string> {
  const strings = StringManager.getInstance().getMoireStrings();
  return new DerivedProperty(
    [
      model.submittedEstimateProperty,
      model.bandSpacingProperty,
      strings.closePatternStringProperty,
      strings.tooSmallStringProperty,
      strings.tooLargeStringProperty,
      strings.noBandsStringProperty,
      strings.tooCoarseStringProperty,
    ],
    (_estimate, spacing, closePattern, tooSmall, tooLarge, noBands, tooCoarse) => {
      const verdict = model.verdict;
      if (verdict === null) {
        return "";
      }
      const close = StringUtils.fillIn(closePattern, {
        value: formatSigned(spacing, 1),
        difference: formatSigned(10 / spacing, 2),
      });
      return { close, tooSmall, tooLarge, noBands, tooCoarse }[verdict];
    },
  );
}

/** Where the bands cross the rulers: what a sighted student would read off the picture. */
export function createBandsProperty(model: MoireModel): TReadOnlyProperty<string> {
  const a11y = StringManager.getInstance().getMoireA11yStrings();
  return new DerivedProperty(
    [
      model.showGridProperty,
      model.bandFrequencyProperty,
      model.bandSpacingProperty,
      a11y.gridHiddenStringProperty,
      a11y.noBandsStringProperty,
      a11y.bandsPatternStringProperty,
      a11y.bandLengthPatternStringProperty,
      a11y.beyondWindowStringProperty,
    ],
    (showGrid, frequency, spacing, gridHidden, noBands, bandsPattern, lengthPattern, beyondWindow) => {
      if (!showGrid) {
        return gridHidden;
      }
      if (!Number.isFinite(spacing)) {
        return noBands;
      }
      const describe = (component: number, rulerLength: number) =>
        Math.abs(component) * rulerLength < 1
          ? beyondWindow
          : StringUtils.fillIn(lengthPattern, { value: formatSigned(1 / Math.abs(component), 1) });
      return StringUtils.fillIn(bandsPattern, {
        across: describe(frequency.x, PATCH_WIDTH),
        down: describe(frequency.y, PATCH_HEIGHT),
      });
    },
  );
}
