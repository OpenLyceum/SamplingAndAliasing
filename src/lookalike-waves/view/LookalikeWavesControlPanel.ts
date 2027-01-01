/**
 * LookalikeWavesControlPanel.ts
 *
 * The two waves and the first sampling rate, then the second rate and its result.
 */

import { DerivedProperty, type NumberProperty, type Property, type TReadOnlyProperty } from "scenerystack/axon";
import type { Node } from "scenerystack/scenery";
import { SamplingAndAliasingPanel } from "../../common/SamplingAndAliasingPanel.js";
import { createPushButton } from "../../common/view/createPushButton.js";
import { createVerdictText } from "../../common/view/createVerdictText.js";
import { createCheckbox, createHeading, createNumberControl, panelColumn } from "../../common/view/samplingControls.js";
import { StringManager } from "../../i18n/StringManager.js";
import { CONTROL_PANEL_WIDTH } from "../../SamplingAndAliasingConstants.js";
import type { LookalikeWavesModel } from "../model/LookalikeWavesModel.js";
import { createMatchProperty, createSecondResultProperty } from "./lookalikeDescriptions.js";

export class LookalikeWavesControlPanel extends SamplingAndAliasingPanel {
  /** Focusable controls in traversal order. */
  public readonly focusOrder: Node[];

  public constructor(
    model: LookalikeWavesModel,
    showWaveAProperty: Property<boolean>,
    showWaveBProperty: Property<boolean>,
  ) {
    const strings = StringManager.getInstance().getLookalikeWavesStrings();
    const common = StringManager.getInstance().getCommonStrings();
    const a11y = StringManager.getInstance().getLookalikeWavesA11yStrings();

    const hertzControl = (
      title: TReadOnlyProperty<string>,
      property: NumberProperty,
      helpText: TReadOnlyProperty<string>,
      accessibleName = title,
    ) =>
      createNumberControl({
        title,
        property,
        range: property.range,
        delta: 1,
        decimalPlaces: 0,
        valuePattern: common.hertzPatternStringProperty,
        helpText,
        accessibleName,
      });
    const waveAControl = hertzControl(
      strings.waveAStringProperty,
      model.waveAProperty,
      a11y.controls.waveAHelpStringProperty,
    );
    const waveBControl = hertzControl(
      strings.waveBStringProperty,
      model.waveBProperty,
      a11y.controls.waveBHelpStringProperty,
    );
    const firstRateControl = hertzControl(
      common.samplingRateStringProperty,
      model.firstRateProperty,
      a11y.controls.firstRateHelpStringProperty,
      a11y.controls.firstRateStringProperty,
    );
    const secondRateControl = hertzControl(
      common.samplingRateStringProperty,
      model.secondRateProperty,
      a11y.controls.secondRateHelpStringProperty,
      a11y.controls.secondRateStringProperty,
    );

    const matchText = createVerdictText(
      createMatchProperty(model),
      new DerivedProperty(
        [model.matchCountProperty, model.firstRateProperty, model.waveAProperty, model.waveBProperty],
        (count, rate, waveA, waveB) => waveA !== waveB && count === rate + 1,
      ),
    );
    const resultProperty = createSecondResultProperty(model);
    const sampleButton = createPushButton(
      strings.sampleAgainStringProperty,
      a11y.controls.sampleAgainHelpStringProperty,
      () => {
        model.sampleAgain();
        sampleButton.addAccessibleContextResponse(resultProperty.value);
      },
      CONTROL_PANEL_WIDTH - 60,
    );
    const resultText = createVerdictText(
      resultProperty,
      new DerivedProperty([model.latestTrialProperty], (trial) => trial?.result === "separated"),
    );
    const waveACheckbox = createCheckbox(
      showWaveAProperty,
      strings.showWaveAStringProperty,
      a11y.controls.showWaveAHelpStringProperty,
    );
    const waveBCheckbox = createCheckbox(
      showWaveBProperty,
      strings.showWaveBStringProperty,
      a11y.controls.showWaveBHelpStringProperty,
    );

    super(
      panelColumn([
        waveACheckbox,
        waveBCheckbox,
        waveAControl,
        waveBControl,
        createHeading(strings.firstSamplingStringProperty),
        firstRateControl,
        matchText,
        createHeading(strings.secondSamplingStringProperty),
        secondRateControl,
        sampleButton,
        resultText,
      ]),
      { minWidth: CONTROL_PANEL_WIDTH, maxWidth: CONTROL_PANEL_WIDTH },
    );
    this.focusOrder = [
      waveACheckbox,
      waveBCheckbox,
      waveAControl,
      waveBControl,
      firstRateControl,
      secondRateControl,
      sampleButton,
    ];
  }
}
