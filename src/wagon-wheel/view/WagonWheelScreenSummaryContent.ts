/**
 * WagonWheelScreenSummaryContent.ts
 *
 * Screen summary for Wagon Wheel, with a live description of the settings and
 * of how the filmed wheel seems to move.
 */

import { DerivedProperty } from "scenerystack/axon";
import { StringUtils } from "scenerystack/phetcommon";
import { ScreenSummaryContent } from "scenerystack/sim";
import { formatSigned } from "../../common/view/formatSigned.js";
import { StringManager } from "../../i18n/StringManager.js";
import type { WagonWheelModel } from "../model/WagonWheelModel.js";
import { motionLabels } from "./wagonWheelDescriptions.js";

export class WagonWheelScreenSummaryContent extends ScreenSummaryContent {
  public constructor(model: WagonWheelModel) {
    const a11y = StringManager.getInstance().getWagonWheelA11yStrings();
    const labels = motionLabels();
    const currentDetailsProperty = new DerivedProperty(
      [
        a11y.currentDetailsPatternStringProperty,
        model.spokeCountProperty,
        model.wheelRateProperty,
        model.cameraRateProperty,
        model.apparentMotionProperty,
        labels.forward,
        labels.backward,
        labels.stopped,
        labels.either,
      ],
      (pattern, spokes, wheelRate, camera, motion) =>
        StringUtils.fillIn(pattern, {
          spokes,
          wheel: formatSigned(wheelRate, 2),
          camera,
          motion: labels[motion].value,
        }),
    );
    super({
      playAreaContent: a11y.screenSummary.playAreaStringProperty,
      controlAreaContent: a11y.screenSummary.controlAreaStringProperty,
      currentDetailsContent: currentDetailsProperty,
      interactionHintContent: a11y.screenSummary.interactionHintStringProperty,
    });
  }
}
