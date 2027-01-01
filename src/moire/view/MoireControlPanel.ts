/**
 * MoireControlPanel.ts
 *
 * Grid settings, drawing options, and the band measurement.
 */

import { DerivedProperty } from "scenerystack/axon";
import type { Node } from "scenerystack/scenery";
import { SamplingAndAliasingPanel } from "../../common/SamplingAndAliasingPanel.js";
import { createPushButton } from "../../common/view/createPushButton.js";
import { createVerdictText } from "../../common/view/createVerdictText.js";
import { createCheckbox, createHeading, createNumberControl, panelColumn } from "../../common/view/samplingControls.js";
import { StringManager } from "../../i18n/StringManager.js";
import { CONTROL_PANEL_WIDTH } from "../../SamplingAndAliasingConstants.js";
import type { MoireModel } from "../model/MoireModel.js";
import { createVerdictProperty } from "./moireDescriptions.js";

export class MoireControlPanel extends SamplingAndAliasingPanel {
  /** Focusable controls in traversal order. */
  public readonly focusOrder: Node[];

  public constructor(model: MoireModel) {
    const strings = StringManager.getInstance().getMoireStrings();
    const a11y = StringManager.getInstance().getMoireA11yStrings();

    const spacingControl = createNumberControl({
      title: strings.gridSpacingStringProperty,
      property: model.gridSpacingProperty,
      range: model.gridSpacingProperty.range,
      delta: 0.01,
      decimalPlaces: 2,
      valuePattern: strings.millimetersPatternStringProperty,
      helpText: a11y.controls.gridSpacingHelpStringProperty,
      keyboardStep: 0.05,
    });
    const angleControl = createNumberControl({
      title: strings.gridAngleStringProperty,
      property: model.gridAngleProperty,
      range: model.gridAngleProperty.range,
      delta: 0.5,
      decimalPlaces: 1,
      valuePattern: strings.degreesPatternStringProperty,
      helpText: a11y.controls.gridAngleHelpStringProperty,
      keyboardStep: 1,
    });
    const shiftControl = createNumberControl({
      title: strings.gridShiftStringProperty,
      property: model.gridShiftProperty,
      range: model.gridShiftProperty.range,
      delta: 0.05,
      decimalPlaces: 2,
      valuePattern: strings.shiftPatternStringProperty,
      helpText: a11y.controls.gridShiftHelpStringProperty,
      keyboardStep: 0.1,
    });
    const gridCheckbox = createCheckbox(
      model.showGridProperty,
      strings.showGridStringProperty,
      a11y.controls.showGridHelpStringProperty,
    );
    const bandCheckbox = createCheckbox(
      model.showBandLinesProperty,
      strings.showBandLinesStringProperty,
      a11y.controls.showBandLinesHelpStringProperty,
    );
    const estimateControl = createNumberControl({
      title: strings.estimateStringProperty,
      property: model.estimateProperty,
      range: model.estimateProperty.range,
      delta: 0.5,
      decimalPlaces: 1,
      valuePattern: strings.millimetersPatternStringProperty,
      helpText: a11y.controls.estimateHelpStringProperty,
      keyboardStep: 1,
    });
    const verdictProperty = createVerdictProperty(model);
    const checkButton = createPushButton(
      StringManager.getInstance().getCommonStrings().checkStringProperty,
      a11y.controls.checkHelpStringProperty,
      () => {
        model.checkEstimate();
        checkButton.addAccessibleContextResponse(verdictProperty.value);
      },
    );
    const verdictText = createVerdictText(
      verdictProperty,
      new DerivedProperty(
        [model.submittedEstimateProperty, model.bandSpacingProperty],
        () => model.verdict === "close",
      ),
    );

    super(
      panelColumn([
        spacingControl,
        angleControl,
        shiftControl,
        gridCheckbox,
        bandCheckbox,
        createHeading(strings.estimateHeadingStringProperty),
        estimateControl,
        checkButton,
        verdictText,
      ]),
      { minWidth: CONTROL_PANEL_WIDTH, maxWidth: CONTROL_PANEL_WIDTH },
    );
    this.focusOrder = [
      spacingControl,
      angleControl,
      shiftControl,
      gridCheckbox,
      bandCheckbox,
      estimateControl,
      checkButton,
    ];
  }
}
