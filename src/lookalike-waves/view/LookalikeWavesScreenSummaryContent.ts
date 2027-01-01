/**
 * LookalikeWavesScreenSummaryContent.ts
 *
 * Screen summary for Lookalike Waves, with a live description of both samplings.
 */

import { PatternStringProperty } from "scenerystack/axon";
import { ScreenSummaryContent } from "scenerystack/sim";
import { StringManager } from "../../i18n/StringManager.js";
import type { LookalikeWavesModel } from "../model/LookalikeWavesModel.js";
import { createMatchProperty, createSecondResultProperty } from "./lookalikeDescriptions.js";

export class LookalikeWavesScreenSummaryContent extends ScreenSummaryContent {
  public constructor(model: LookalikeWavesModel) {
    const a11y = StringManager.getInstance().getLookalikeWavesA11yStrings();
    super({
      playAreaContent: a11y.screenSummary.playAreaStringProperty,
      controlAreaContent: a11y.screenSummary.controlAreaStringProperty,
      currentDetailsContent: new PatternStringProperty(a11y.currentDetailsPatternStringProperty, {
        a: model.waveAProperty,
        b: model.waveBProperty,
        rate: model.firstRateProperty,
        match: createMatchProperty(model),
        second: createSecondResultProperty(model),
      }),
      interactionHintContent: a11y.screenSummary.interactionHintStringProperty,
    });
  }
}
