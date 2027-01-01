/**
 * MoireScreenView.ts
 *
 * The patch of stripes with its rulers and line counts on the left, and controls
 * on the right.
 */

import { DerivedProperty, PatternStringProperty } from "scenerystack/axon";
import { type EmptySelfOptions, optionize } from "scenerystack/phet-core";
import { HBox, Node, Text } from "scenerystack/scenery";
import { ScreenView, type ScreenViewOptions } from "scenerystack/sim";
import { createBackground, createResetAllButton } from "../../common/view/createScreenControls.js";
import { formatSigned } from "../../common/view/formatSigned.js";
import { StringManager } from "../../i18n/StringManager.js";
import SamplingAndAliasingColors from "../../SamplingAndAliasingColors.js";
import { FONTS, SCREEN_VIEW_MARGIN, STRIPE_SPACING } from "../../SamplingAndAliasingConstants.js";
import type { MoireModel } from "../model/MoireModel.js";
import { MoireControlPanel } from "./MoireControlPanel.js";
import { MoirePatchNode } from "./MoirePatchNode.js";
import { MoireScreenSummaryContent } from "./MoireScreenSummaryContent.js";

const PLAY_AREA_WIDTH = 728;
const MILLIMETERS_PER_CENTIMETER = 10;

export type MoireScreenViewOptions = ScreenViewOptions;

export class MoireScreenView extends ScreenView {
  public constructor(model: MoireModel, providedOptions?: MoireScreenViewOptions) {
    const options = optionize<MoireScreenViewOptions, EmptySelfOptions, ScreenViewOptions>()(
      { screenSummaryContent: new MoireScreenSummaryContent(model) },
      providedOptions,
    );
    super(options);

    const strings = StringManager.getInstance().getMoireStrings();
    const a11y = StringManager.getInstance().getMoireA11yStrings();

    const patch = new MoirePatchNode(model);
    patch.x = SCREEN_VIEW_MARGIN;
    patch.y = SCREEN_VIEW_MARGIN;

    const textOptions = {
      font: FONTS.LABEL,
      fill: SamplingAndAliasingColors.textColorProperty,
      maxWidth: PLAY_AREA_WIDTH / 3 - 20,
    };
    const readouts = new HBox({
      spacing: 30,
      children: [
        new Text(
          new PatternStringProperty(strings.stripesPatternStringProperty, {
            value: formatSigned(MILLIMETERS_PER_CENTIMETER / STRIPE_SPACING, 2),
          }),
          textOptions,
        ),
        new Text(
          new PatternStringProperty(strings.gridPatternStringProperty, {
            value: new DerivedProperty([model.gridSpacingProperty], (spacing) =>
              formatSigned(MILLIMETERS_PER_CENTIMETER / spacing, 2),
            ),
          }),
          textOptions,
        ),
        new Text(strings.rulerLabelStringProperty, textOptions),
      ],
      left: patch.left + 26,
      top: patch.bottom + 14,
    });

    const controlPanel = new MoireControlPanel(model);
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

    for (const node of [createBackground(this.layoutBounds), patch, readouts, controlPanel, resetAllButton]) {
      this.addChild(node);
    }
    this.addChild(new Node({ pdomOrder: [...controlPanel.focusOrder, resetAllButton] }));
  }
}
