/**
 * LookalikeWavesScreenView.ts
 *
 * The first and second samplings above one another, the record below, and
 * controls on the right.
 */

import { BooleanProperty, DerivedProperty } from "scenerystack/axon";
import { type EmptySelfOptions, optionize } from "scenerystack/phet-core";
import { Node } from "scenerystack/scenery";
import { ScreenView, type ScreenViewOptions } from "scenerystack/sim";
import { createBackground, createResetAllButton } from "../../common/view/createScreenControls.js";
import { LegendNode } from "../../common/view/LegendNode.js";
import { StringManager } from "../../i18n/StringManager.js";
import SamplingAndAliasingColors from "../../SamplingAndAliasingColors.js";
import { SCREEN_VIEW_MARGIN } from "../../SamplingAndAliasingConstants.js";
import type { LookalikeWavesModel } from "../model/LookalikeWavesModel.js";
import { LookalikeWavesControlPanel } from "./LookalikeWavesControlPanel.js";
import { LookalikeWavesScreenSummaryContent } from "./LookalikeWavesScreenSummaryContent.js";
import { SampledWavesNode } from "./SampledWavesNode.js";
import { WaveTrialsNode } from "./WaveTrialsNode.js";

const PLAY_AREA_WIDTH = 728;
const GRAPH_HEIGHT = 212;

export type LookalikeWavesScreenViewOptions = ScreenViewOptions;

export class LookalikeWavesScreenView extends ScreenView {
  // View-only: whether each continuous curve is drawn. The samples always are.
  private readonly showWaveAProperty = new BooleanProperty(true);
  private readonly showWaveBProperty = new BooleanProperty(true);

  public constructor(model: LookalikeWavesModel, providedOptions?: LookalikeWavesScreenViewOptions) {
    const options = optionize<LookalikeWavesScreenViewOptions, EmptySelfOptions, ScreenViewOptions>()(
      { screenSummaryContent: new LookalikeWavesScreenSummaryContent(model) },
      providedOptions,
    );
    super(options);

    const strings = StringManager.getInstance().getLookalikeWavesStrings();
    const a11y = StringManager.getInstance().getLookalikeWavesA11yStrings();

    const firstGraph = new SampledWavesNode(
      model,
      strings.firstSamplingStringProperty,
      model.firstRateProperty,
      new BooleanProperty(true),
      this.showWaveAProperty,
      this.showWaveBProperty,
      PLAY_AREA_WIDTH,
      GRAPH_HEIGHT,
    );
    firstGraph.x = SCREEN_VIEW_MARGIN;
    firstGraph.y = SCREEN_VIEW_MARGIN;
    const secondGraph = new SampledWavesNode(
      model,
      strings.secondSamplingStringProperty,
      model.secondRateProperty,
      new DerivedProperty([model.latestTrialProperty], (trial) => trial !== null),
      this.showWaveAProperty,
      this.showWaveBProperty,
      PLAY_AREA_WIDTH,
      GRAPH_HEIGHT,
    );
    secondGraph.x = SCREEN_VIEW_MARGIN;
    secondGraph.y = firstGraph.y + GRAPH_HEIGHT + 8;

    const legend = new LegendNode(
      [
        { label: strings.waveAStringProperty, color: SamplingAndAliasingColors.waveAColorProperty, symbol: "line" },
        { label: strings.samplesOfAStringProperty, color: SamplingAndAliasingColors.waveAColorProperty, symbol: "dot" },
        { label: strings.waveBStringProperty, color: SamplingAndAliasingColors.waveBColorProperty, symbol: "line" },
        { label: strings.samplesOfBStringProperty, color: SamplingAndAliasingColors.waveBColorProperty, symbol: "dot" },
      ],
      PLAY_AREA_WIDTH,
    );
    legend.left = SCREEN_VIEW_MARGIN + 26;
    legend.top = secondGraph.y + GRAPH_HEIGHT + 8;

    const trialsNode = new WaveTrialsNode(model, PLAY_AREA_WIDTH - 26);
    trialsNode.left = legend.left;
    trialsNode.top = legend.bottom + 10;

    const controlPanel = new LookalikeWavesControlPanel(model, this.showWaveAProperty, this.showWaveBProperty);
    controlPanel.right = this.layoutBounds.maxX - SCREEN_VIEW_MARGIN;
    controlPanel.top = SCREEN_VIEW_MARGIN;

    const resetAllButton = createResetAllButton(
      this.layoutBounds,
      a11y.controls.resetAllHelpStringProperty,
      a11y.responses.resetAllStringProperty,
      () => {
        this.interruptSubtreeInput();
        model.reset();
        this.showWaveAProperty.reset();
        this.showWaveBProperty.reset();
      },
    );

    for (const node of [
      createBackground(this.layoutBounds),
      firstGraph,
      secondGraph,
      legend,
      trialsNode,
      controlPanel,
      resetAllButton,
    ]) {
      this.addChild(node);
    }
    this.addChild(new Node({ pdomOrder: [...controlPanel.focusOrder, resetAllButton] }));
  }
}
