/**
 * FilterFirstControlPanel.ts
 *
 * Signal, sampling and filter settings, and the prediction.
 */

import { DerivedProperty, type NumberProperty, type TReadOnlyProperty } from "scenerystack/axon";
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
import type { BetterOrder, FilterFirstModel } from "../model/FilterFirstModel.js";
import { createVerdictProperty } from "./filterDescriptions.js";

export class FilterFirstControlPanel extends SamplingAndAliasingPanel {
  /** Focusable controls in traversal order. */
  public readonly focusOrder: Node[];

  public constructor(model: FilterFirstModel) {
    const strings = StringManager.getInstance().getFilterFirstStrings();
    const common = StringManager.getInstance().getCommonStrings();
    const a11y = StringManager.getInstance().getFilterFirstA11yStrings();

    const hertzControl = (
      title: TReadOnlyProperty<string>,
      property: NumberProperty,
      helpText: TReadOnlyProperty<string>,
    ) =>
      createNumberControl({
        title,
        property,
        range: property.range,
        delta: 1,
        decimalPlaces: 0,
        valuePattern: common.hertzPatternStringProperty,
        helpText,
      });
    const toneControl = hertzControl(
      strings.toneStringProperty,
      model.toneProperty,
      a11y.controls.toneHelpStringProperty,
    );
    const interferenceControl = hertzControl(
      strings.interferenceStringProperty,
      model.interferenceProperty,
      a11y.controls.interferenceHelpStringProperty,
    );
    const strengthControl = createNumberControl({
      title: strings.strengthStringProperty,
      property: model.interferenceAmplitudeProperty,
      range: model.interferenceAmplitudeProperty.range,
      delta: 0.1,
      decimalPlaces: 1,
      helpText: a11y.controls.strengthHelpStringProperty,
    });
    const rateControl = hertzControl(
      common.samplingRateStringProperty,
      model.samplingRateProperty,
      a11y.controls.samplingRateHelpStringProperty,
    );
    const cutoffControl = hertzControl(
      strings.cutoffStringProperty,
      model.cutoffProperty,
      a11y.controls.cutoffHelpStringProperty,
    );

    const question = createStatusText(strings.questionStringProperty, CONTROL_PANEL_WIDTH - 24, 36);
    const predictionGroup = createRadioGroup<BetterOrder>(
      model.check.choiceProperty,
      [
        { value: "filterFirst", label: strings.filterFirstChoiceStringProperty },
        { value: "sampleFirst", label: strings.sampleFirstChoiceStringProperty },
        { value: "same", label: strings.sameChoiceStringProperty },
      ],
      strings.questionStringProperty,
      a11y.controls.questionHelpStringProperty,
    );
    const verdictProperty = createVerdictProperty(model);
    const checkButton = createPushButton(common.checkStringProperty, a11y.controls.checkHelpStringProperty, () => {
      model.submitPrediction();
      checkButton.addAccessibleContextResponse(verdictProperty.value);
    });
    const verdictText = createVerdictText(
      verdictProperty,
      new DerivedProperty(
        [model.check.submittedProperty, model.betterOrderProperty],
        (submitted, better) => submitted === better,
      ),
    );
    const outputsCheckbox = createCheckbox(
      model.showOutputsProperty,
      strings.showOutputsStringProperty,
      a11y.controls.showOutputsHelpStringProperty,
    );

    super(
      panelColumn([
        toneControl,
        interferenceControl,
        strengthControl,
        rateControl,
        cutoffControl,
        question,
        predictionGroup,
        checkButton,
        outputsCheckbox,
        verdictText,
      ]),
      { minWidth: CONTROL_PANEL_WIDTH, maxWidth: CONTROL_PANEL_WIDTH },
    );
    this.focusOrder = [
      toneControl,
      interferenceControl,
      strengthControl,
      rateControl,
      cutoffControl,
      predictionGroup,
      checkButton,
      outputsCheckbox,
    ];
  }
}
