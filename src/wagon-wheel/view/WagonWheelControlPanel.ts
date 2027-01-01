/**
 * WagonWheelControlPanel.ts
 *
 * Wheel and camera settings, drawing options, and the question about the video.
 */

import { DerivedProperty } from "scenerystack/axon";
import type { Node } from "scenerystack/scenery";
import { SamplingAndAliasingPanel } from "../../common/SamplingAndAliasingPanel.js";
import { createPushButton } from "../../common/view/createPushButton.js";
import { createStatusText } from "../../common/view/createScreenControls.js";
import { createVerdictText } from "../../common/view/createVerdictText.js";
import {
  createCheckbox,
  createNumberControl,
  createRadioGroup,
  panelColumn,
} from "../../common/view/samplingControls.js";
import { StringManager } from "../../i18n/StringManager.js";
import { CONTROL_PANEL_WIDTH } from "../../SamplingAndAliasingConstants.js";
import type { ApparentMotion, WagonWheelModel } from "../model/WagonWheelModel.js";
import { createVerdictProperty, motionLabels } from "./wagonWheelDescriptions.js";

export class WagonWheelControlPanel extends SamplingAndAliasingPanel {
  /** Focusable controls in traversal order. */
  public readonly focusOrder: Node[];

  public constructor(model: WagonWheelModel) {
    const strings = StringManager.getInstance().getWagonWheelStrings();
    const common = StringManager.getInstance().getCommonStrings();
    const a11y = StringManager.getInstance().getWagonWheelA11yStrings();

    const spokeControl = createNumberControl({
      title: strings.spokesStringProperty,
      property: model.spokeCountProperty,
      range: model.spokeCountProperty.range,
      delta: 1,
      decimalPlaces: 0,
      helpText: a11y.controls.spokesHelpStringProperty,
    });
    const wheelRateControl = createNumberControl({
      title: strings.wheelRateStringProperty,
      property: model.wheelRateProperty,
      range: model.wheelRateProperty.range,
      delta: 0.05,
      decimalPlaces: 2,
      valuePattern: strings.revolutionsPatternStringProperty,
      helpText: a11y.controls.wheelRateHelpStringProperty,
      keyboardStep: 0.1,
    });
    const cameraRateControl = createNumberControl({
      title: strings.cameraRateStringProperty,
      property: model.cameraRateProperty,
      range: model.cameraRateProperty.range,
      delta: 1,
      decimalPlaces: 0,
      valuePattern: strings.framesPatternStringProperty,
      helpText: a11y.controls.cameraRateHelpStringProperty,
    });
    const markCheckbox = createCheckbox(
      model.markSpokeProperty,
      strings.markSpokeStringProperty,
      a11y.controls.markSpokeHelpStringProperty,
    );
    const turnCheckbox = createCheckbox(
      model.showTurnProperty,
      strings.showTurnStringProperty,
      a11y.controls.showTurnHelpStringProperty,
    );

    const question = createStatusText(strings.questionStringProperty, CONTROL_PANEL_WIDTH - 24, 36);
    const labels = motionLabels();
    const answerGroup = createRadioGroup<ApparentMotion>(
      model.check.choiceProperty,
      (["forward", "backward", "stopped", "either"] as const).map((value) => ({ value, label: labels[value] })),
      strings.questionStringProperty,
      a11y.controls.questionHelpStringProperty,
    );
    const verdictProperty = createVerdictProperty(model);
    const checkButton = createPushButton(common.checkStringProperty, a11y.controls.checkHelpStringProperty, () => {
      model.check.submit();
      checkButton.addAccessibleContextResponse(verdictProperty.value);
    });
    const verdictText = createVerdictText(
      verdictProperty,
      new DerivedProperty(
        [model.check.submittedProperty, model.apparentMotionProperty],
        (submitted, motion) => submitted === motion,
      ),
    );

    super(
      panelColumn([
        spokeControl,
        wheelRateControl,
        cameraRateControl,
        markCheckbox,
        turnCheckbox,
        question,
        answerGroup,
        checkButton,
        verdictText,
      ]),
      { minWidth: CONTROL_PANEL_WIDTH, maxWidth: CONTROL_PANEL_WIDTH },
    );
    this.focusOrder = [
      spokeControl,
      wheelRateControl,
      cameraRateControl,
      markCheckbox,
      turnCheckbox,
      answerGroup,
      checkButton,
    ];
  }
}
