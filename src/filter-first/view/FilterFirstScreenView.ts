/**
 * FilterFirstScreenView.ts
 *
 * Three rows, each a signal beside its spectrum: the input, then the output of
 * each processing order. Controls are on the right.
 */

import {
  BooleanProperty,
  DerivedProperty,
  PatternStringProperty,
  StringProperty,
  type TReadOnlyProperty,
} from "scenerystack/axon";
import { toFixed } from "scenerystack/dot";
import { type EmptySelfOptions, optionize } from "scenerystack/phet-core";
import { Node, Text } from "scenerystack/scenery";
import { ScreenView, type ScreenViewOptions } from "scenerystack/sim";
import { createBackground, createResetAllButton } from "../../common/view/createScreenControls.js";
import { LegendNode } from "../../common/view/LegendNode.js";
import { StringManager } from "../../i18n/StringManager.js";
import SamplingAndAliasingColors from "../../SamplingAndAliasingColors.js";
import { FONTS, SCREEN_VIEW_MARGIN } from "../../SamplingAndAliasingConstants.js";
import type { FilterFirstModel, Spectrum } from "../model/FilterFirstModel.js";
import { FilterFirstControlPanel } from "./FilterFirstControlPanel.js";
import { FilterFirstScreenSummaryContent } from "./FilterFirstScreenSummaryContent.js";
import { SampledSignalNode } from "./SampledSignalNode.js";
import { SpectrumNode } from "./SpectrumNode.js";

const PLAY_AREA_WIDTH = 728;
const ROW_HEIGHT = 178;
const ROW_GAP = 5;
const SIGNAL_WIDTH = 460;
const SPECTRUM_WIDTH = PLAY_AREA_WIDTH - SIGNAL_WIDTH - 12;

export type FilterFirstScreenViewOptions = ScreenViewOptions;

export class FilterFirstScreenView extends ScreenView {
  public constructor(model: FilterFirstModel, providedOptions?: FilterFirstScreenViewOptions) {
    const options = optionize<FilterFirstScreenViewOptions, EmptySelfOptions, ScreenViewOptions>()(
      { screenSummaryContent: new FilterFirstScreenSummaryContent(model) },
      providedOptions,
    );
    super(options);

    const strings = StringManager.getInstance().getFilterFirstStrings();
    const a11y = StringManager.getInstance().getFilterFirstA11yStrings();
    this.addChild(createBackground(this.layoutBounds));

    const noTitleProperty = new StringProperty("");
    const addRow = (
      index: number,
      title: TReadOnlyProperty<string>,
      spectrum: TReadOnlyProperty<Spectrum>,
      shown: TReadOnlyProperty<boolean>,
      errorProperty: TReadOnlyProperty<number> | null,
    ) => {
      const y = SCREEN_VIEW_MARGIN + index * (ROW_HEIGHT + ROW_GAP);
      const signal = new SampledSignalNode(model, title, spectrum, shown, SIGNAL_WIDTH, ROW_HEIGHT);
      signal.x = SCREEN_VIEW_MARGIN;
      signal.y = y;
      const spectrumNode = new SpectrumNode(model, noTitleProperty, spectrum, shown, SPECTRUM_WIDTH, ROW_HEIGHT);
      spectrumNode.x = SCREEN_VIEW_MARGIN + PLAY_AREA_WIDTH - SPECTRUM_WIDTH;
      spectrumNode.y = y;
      this.addChild(signal);
      this.addChild(spectrumNode);
      if (errorProperty) {
        // The spectrum's empty title row holds the error, clear of the signal's own title.
        this.addChild(
          new Text(
            new PatternStringProperty(strings.errorPatternStringProperty, {
              error: new DerivedProperty([errorProperty], (error) => toFixed(error, 2)),
            }),
            {
              font: FONTS.TITLE,
              fill: SamplingAndAliasingColors.outputColorProperty,
              maxWidth: SPECTRUM_WIDTH - 30,
              left: spectrumNode.x + 26,
              top: y,
              visibleProperty: shown,
            },
          ),
        );
      }
    };
    addRow(0, strings.inputStringProperty, model.inputProperty, new BooleanProperty(true), null);
    addRow(
      1,
      strings.filterThenSampleStringProperty,
      model.filterFirstProperty,
      model.showOutputsProperty,
      model.filterFirstErrorProperty,
    );
    addRow(
      2,
      strings.sampleThenFilterStringProperty,
      model.sampleFirstProperty,
      model.showOutputsProperty,
      model.sampleFirstErrorProperty,
    );

    const legend = new LegendNode(
      [
        {
          label: strings.wantedToneStringProperty,
          color: SamplingAndAliasingColors.waveAColorProperty,
          symbol: "dashed",
        },
        {
          label: strings.interferenceStringProperty,
          color: SamplingAndAliasingColors.waveBColorProperty,
          symbol: "line",
        },
        { label: strings.signalStringProperty, color: SamplingAndAliasingColors.outputColorProperty, symbol: "line" },
        {
          label: strings.lowPassStringProperty,
          color: SamplingAndAliasingColors.filterGainColorProperty,
          symbol: "line",
        },
        { label: strings.halfRateStringProperty, color: SamplingAndAliasingColors.textColorProperty, symbol: "dashed" },
      ],
      PLAY_AREA_WIDTH,
    );
    legend.left = SCREEN_VIEW_MARGIN + 26;
    legend.bottom = this.layoutBounds.maxY - SCREEN_VIEW_MARGIN;

    const controlPanel = new FilterFirstControlPanel(model);
    controlPanel.right = this.layoutBounds.maxX - SCREEN_VIEW_MARGIN;
    controlPanel.top = SCREEN_VIEW_MARGIN;

    const resetAllButton = createResetAllButton(
      this.layoutBounds,
      a11y.controls.resetAllHelpStringProperty,
      a11y.responses.resetAllStringProperty,
      () => {
        this.interruptSubtreeInput();
        model.reset();
      },
    );

    this.addChild(legend);
    this.addChild(controlPanel);
    this.addChild(resetAllButton);
    this.addChild(new Node({ pdomOrder: [...controlPanel.focusOrder, resetAllButton] }));
  }
}
