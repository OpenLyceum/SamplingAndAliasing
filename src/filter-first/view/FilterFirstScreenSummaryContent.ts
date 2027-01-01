/**
 * FilterFirstScreenSummaryContent.ts
 *
 * Screen summary for Filter First. The outputs are described only while they are
 * shown, so the description does not give away the prediction.
 */

import { DerivedProperty, PatternStringProperty } from "scenerystack/axon";
import { StringUtils } from "scenerystack/phetcommon";
import { ScreenSummaryContent } from "scenerystack/sim";
import { formatSigned } from "../../common/view/formatSigned.js";
import { StringManager } from "../../i18n/StringManager.js";
import type { FilterFirstModel } from "../model/FilterFirstModel.js";

export class FilterFirstScreenSummaryContent extends ScreenSummaryContent {
  public constructor(model: FilterFirstModel) {
    const a11y = StringManager.getInstance().getFilterFirstA11yStrings();
    const outputsProperty = new DerivedProperty(
      [
        model.showOutputsProperty,
        model.sampleFirstProperty,
        model.filterFirstErrorProperty,
        model.sampleFirstErrorProperty,
        a11y.outputsPatternStringProperty,
        a11y.outputsHiddenStringProperty,
      ],
      (shown, sampleFirst, filterFirstError, sampleFirstError, pattern, hidden) =>
        shown
          ? StringUtils.fillIn(pattern, {
              folded: formatSigned(sampleFirst.interference.frequency, 1),
              filterFirst: formatSigned(filterFirstError, 2),
              sampleFirst: formatSigned(sampleFirstError, 2),
            })
          : hidden,
    );
    super({
      playAreaContent: a11y.screenSummary.playAreaStringProperty,
      controlAreaContent: a11y.screenSummary.controlAreaStringProperty,
      currentDetailsContent: new PatternStringProperty(a11y.currentDetailsPatternStringProperty, {
        tone: model.toneProperty,
        interference: model.interferenceProperty,
        strength: new DerivedProperty([model.interferenceAmplitudeProperty], (strength) => formatSigned(strength, 1)),
        rate: model.samplingRateProperty,
        cutoff: model.cutoffProperty,
        outputs: outputsProperty,
      }),
      interactionHintContent: a11y.screenSummary.interactionHintStringProperty,
    });
  }
}
