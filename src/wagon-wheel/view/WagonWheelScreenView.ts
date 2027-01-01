/**
 * WagonWheelScreenView.ts
 *
 * The real wheel and the video side by side, the film strip and time controls
 * below, and controls on the right.
 */

import { DerivedProperty, Multilink, PatternStringProperty, type TReadOnlyProperty } from "scenerystack/axon";
import { type EmptySelfOptions, optionize } from "scenerystack/phet-core";
import { StringUtils } from "scenerystack/phetcommon";
import { type Color, HBox, Node, type ProfileColorProperty, Rectangle, Text, VBox } from "scenerystack/scenery";
import { TimeControlNode } from "scenerystack/scenery-phet";
import { ScreenView, type ScreenViewOptions } from "scenerystack/sim";
import {
  FLAT_PLAY_PAUSE_STEP_BUTTON_OPTIONS,
  TIME_CONTROL_SPEED_RADIO_OPTIONS,
} from "../../common/SamplingAndAliasingButtonOptions.js";
import { createBackground, createResetAllButton } from "../../common/view/createScreenControls.js";
import { formatSigned } from "../../common/view/formatSigned.js";
import { StringManager } from "../../i18n/StringManager.js";
import SamplingAndAliasingColors from "../../SamplingAndAliasingColors.js";
import { FONTS, SCREEN_VIEW_MARGIN } from "../../SamplingAndAliasingConstants.js";
import type { WagonWheelModel } from "../model/WagonWheelModel.js";
import { FilmStripNode } from "./FilmStripNode.js";
import { TurnArcsNode } from "./TurnArcsNode.js";
import { WagonWheelControlPanel } from "./WagonWheelControlPanel.js";
import { WagonWheelScreenSummaryContent } from "./WagonWheelScreenSummaryContent.js";
import { WheelNode } from "./WheelNode.js";
import { ANGLE_DECIMAL_PLACES } from "./wagonWheelDescriptions.js";

const PLAY_AREA_WIDTH = 728;
const VIEWPORT_GAP = 12;
const VIEWPORT_WIDTH = (PLAY_AREA_WIDTH - VIEWPORT_GAP) / 2;
const VIEWPORT_HEIGHT = 252;
const WHEEL_RADIUS = 96;

export type WagonWheelScreenViewOptions = ScreenViewOptions;

export class WagonWheelScreenView extends ScreenView {
  public constructor(model: WagonWheelModel, providedOptions?: WagonWheelScreenViewOptions) {
    const options = optionize<WagonWheelScreenViewOptions, EmptySelfOptions, ScreenViewOptions>()(
      { screenSummaryContent: new WagonWheelScreenSummaryContent(model) },
      providedOptions,
    );
    super(options);

    const strings = StringManager.getInstance().getWagonWheelStrings();
    const a11y = StringManager.getInstance().getWagonWheelA11yStrings();

    // ── The two wheels ────────────────────────────────────────────────────────
    const createViewport = (title: TReadOnlyProperty<string>, background: ProfileColorProperty, content: Node[]) => {
      for (const node of content) {
        node.x = VIEWPORT_WIDTH / 2;
        node.y = VIEWPORT_HEIGHT / 2;
      }
      return new VBox({
        spacing: 5,
        align: "left",
        children: [
          new Text(title, {
            font: FONTS.TITLE,
            fill: SamplingAndAliasingColors.textColorProperty,
            maxWidth: VIEWPORT_WIDTH,
          }),
          new Node({
            children: [
              new Rectangle(0, 0, VIEWPORT_WIDTH, VIEWPORT_HEIGHT, {
                fill: background,
                stroke: SamplingAndAliasingColors.graphGridColorProperty,
              }),
              ...content,
            ],
          }),
        ],
      });
    };
    const realWheel = new WheelNode(WHEEL_RADIUS, model.spokeCountProperty, model.markSpokeProperty);
    const filmedWheel = new WheelNode(WHEEL_RADIUS, model.spokeCountProperty, model.markSpokeProperty);
    const turnArcs = new TurnArcsNode(WHEEL_RADIUS);
    const wheels = new HBox({
      spacing: VIEWPORT_GAP,
      left: SCREEN_VIEW_MARGIN,
      top: SCREEN_VIEW_MARGIN,
      children: [
        createViewport(strings.realWheelStringProperty, SamplingAndAliasingColors.backgroundColorProperty, [realWheel]),
        createViewport(strings.videoStringProperty, SamplingAndAliasingColors.frameBackgroundColorProperty, [
          filmedWheel,
          turnArcs,
        ]),
      ],
    });

    // ── Turn per frame, in the colors of the arcs ──────────────────────────────
    const turnReadout = (
      pattern: TReadOnlyProperty<string>,
      revolutionsProperty: TReadOnlyProperty<number>,
      fill: TReadOnlyProperty<Color>,
    ) =>
      new Text(
        new PatternStringProperty(pattern, {
          angle: new DerivedProperty([revolutionsProperty], (turn) => formatSigned(turn * 360, ANGLE_DECIMAL_PLACES)),
        }),
        { font: FONTS.LABEL, fill, maxWidth: PLAY_AREA_WIDTH / 3 - 10 },
      );
    const turnReadouts = new HBox({
      spacing: 15,
      children: [
        turnReadout(
          strings.trueTurnPatternStringProperty,
          model.turnPerFrameProperty,
          SamplingAndAliasingColors.trueTurnColorProperty,
        ),
        turnReadout(
          strings.spacingPatternStringProperty,
          model.spacingProperty,
          SamplingAndAliasingColors.textColorProperty,
        ),
        turnReadout(
          strings.smallestTurnPatternStringProperty,
          model.apparentTurnPerFrameProperty,
          SamplingAndAliasingColors.apparentTurnColorProperty,
        ),
      ],
      visibleProperty: model.showTurnProperty,
      left: wheels.left,
      top: wheels.bottom + 8,
    });

    // ── Film strip ────────────────────────────────────────────────────────────
    const filmTitle = new Text(strings.filmStripStringProperty, {
      font: FONTS.TITLE,
      fill: SamplingAndAliasingColors.textColorProperty,
      maxWidth: PLAY_AREA_WIDTH,
      left: wheels.left,
      top: wheels.bottom + 36,
    });
    const filmStrip = new FilmStripNode(model, PLAY_AREA_WIDTH);
    filmStrip.left = wheels.left;
    filmStrip.top = filmTitle.bottom + 5;

    Multilink.multilink(
      [model.timer.timeProperty, model.wheelRateProperty, model.cameraRateProperty, model.showTurnProperty],
      (_time, _wheelRate, _cameraRate, showTurn) => {
        const latest = model.frameIndex;
        realWheel.setAngle(model.wheelAngle);
        filmedWheel.setAngle(model.frameAngle(latest));
        filmedWheel.setPreviousAngle(showTurn ? model.frameAngle(latest - 1) : null);
        filmStrip.update();
      },
    );
    Multilink.multilink(
      [
        model.timer.timeProperty,
        model.turnPerFrameProperty,
        model.apparentTurnPerFrameProperty,
        model.showTurnProperty,
      ],
      (_time, trueTurn, apparentTurn, showTurn) => {
        turnArcs.visible = showTurn;
        if (showTurn) {
          turnArcs.update(model.frameAngle(model.frameIndex - 1), trueTurn, apparentTurn);
        }
      },
    );

    // ── Time controls: the step buttons move by one camera frame ────────────────
    const stepFrames = (count: number) => {
      model.stepFrames(count);
      const motions = {
        forward: a11y.responses.motionForwardStringProperty,
        backward: a11y.responses.motionBackwardStringProperty,
        stopped: a11y.responses.motionStoppedStringProperty,
        either: a11y.responses.motionEitherStringProperty,
      };
      timeControl.addAccessibleContextResponse(
        StringUtils.fillIn(a11y.responses.framePatternStringProperty, {
          frame: formatSigned(model.frameIndex, 0),
          angle: formatSigned(Math.abs(model.apparentTurnPerFrameProperty.value) * 360, ANGLE_DECIMAL_PLACES),
          motion: motions[model.apparentMotionProperty.value],
        }),
      );
    };
    const timeControl = new TimeControlNode(model.timer.isPlayingProperty, {
      ...TIME_CONTROL_SPEED_RADIO_OPTIONS,
      timeSpeedProperty: model.timer.timeSpeedProperty,
      timeSpeeds: [...model.timer.timeSpeeds],
      playPauseStepButtonOptions: {
        ...FLAT_PLAY_PAUSE_STEP_BUTTON_OPTIONS,
        includeStepBackwardButton: true,
        stepBackwardButtonOptions: {
          ...FLAT_PLAY_PAUSE_STEP_BUTTON_OPTIONS.stepBackwardButtonOptions,
          accessibleName: a11y.controls.previousFrameStringProperty,
          listener: () => stepFrames(-1),
        },
        stepForwardButtonOptions: {
          ...FLAT_PLAY_PAUSE_STEP_BUTTON_OPTIONS.stepForwardButtonOptions,
          accessibleName: a11y.controls.nextFrameStringProperty,
          listener: () => stepFrames(1),
        },
      },
      centerX: wheels.centerX,
      bottom: this.layoutBounds.maxY - SCREEN_VIEW_MARGIN,
    });

    const controlPanel = new WagonWheelControlPanel(model);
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

    for (const node of [
      createBackground(this.layoutBounds),
      wheels,
      turnReadouts,
      filmTitle,
      filmStrip,
      controlPanel,
      timeControl,
      resetAllButton,
    ]) {
      this.addChild(node);
    }
    this.addChild(new Node({ pdomOrder: [timeControl, ...controlPanel.focusOrder, resetAllButton] }));
  }
}
