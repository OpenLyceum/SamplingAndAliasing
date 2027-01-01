/**
 * MoireScreenSummaryContent.ts
 *
 * Screen summary for Moiré, with a live description of the grid and the bands.
 */

import { DerivedProperty, PatternStringProperty } from "scenerystack/axon";
import { ScreenSummaryContent } from "scenerystack/sim";
import { formatSigned } from "../../common/view/formatSigned.js";
import { StringManager } from "../../i18n/StringManager.js";
import type { MoireModel } from "../model/MoireModel.js";
import { createBandsProperty } from "./moireDescriptions.js";

export class MoireScreenSummaryContent extends ScreenSummaryContent {
  public constructor(model: MoireModel) {
    const a11y = StringManager.getInstance().getMoireA11yStrings();
    super({
      playAreaContent: a11y.screenSummary.playAreaStringProperty,
      controlAreaContent: a11y.screenSummary.controlAreaStringProperty,
      currentDetailsContent: new PatternStringProperty(a11y.currentDetailsPatternStringProperty, {
        spacing: new DerivedProperty([model.gridSpacingProperty], (spacing) => formatSigned(spacing, 2)),
        angle: new DerivedProperty([model.gridAngleProperty], (angle) => formatSigned(angle, 1)),
        bands: createBandsProperty(model),
      }),
      interactionHintContent: a11y.screenSummary.interactionHintStringProperty,
    });
  }
}
