/**
 * createScreenControls.ts
 *
 * Pieces every screen view needs: the themed background, wrapped status text,
 * and a Reset All button in the bottom-right corner.
 */

import type { TReadOnlyProperty } from "scenerystack/axon";
import type { Bounds2 } from "scenerystack/dot";
import { Rectangle, RichText } from "scenerystack/scenery";
import { ResetAllButton } from "scenerystack/scenery-phet";
import SamplingAndAliasingColors from "../../SamplingAndAliasingColors.js";
import { FONTS, SCREEN_VIEW_MARGIN } from "../../SamplingAndAliasingConstants.js";
import { FLAT_RESET_ALL_BUTTON_OPTIONS } from "../SamplingAndAliasingButtonOptions.js";

export function createBackground(layoutBounds: Bounds2): Rectangle {
  return new Rectangle(0, 0, layoutBounds.width, layoutBounds.height, {
    fill: SamplingAndAliasingColors.backgroundColorProperty,
  });
}

/** Text that wraps at the given width and, in any language, shrinks rather than grow past maxHeight. */
export function createStatusText(string: TReadOnlyProperty<string>, width: number, maxHeight: number): RichText {
  return new RichText(string, {
    font: FONTS.LABEL,
    fill: SamplingAndAliasingColors.textColorProperty,
    lineWrap: width,
    maxWidth: width,
    maxHeight,
  });
}

export function createResetAllButton(
  layoutBounds: Bounds2,
  helpText: TReadOnlyProperty<string>,
  response: TReadOnlyProperty<string>,
  listener: () => void,
): ResetAllButton {
  return new ResetAllButton({
    ...FLAT_RESET_ALL_BUTTON_OPTIONS,
    accessibleHelpText: helpText,
    accessibleContextResponse: response,
    listener,
    right: layoutBounds.maxX - SCREEN_VIEW_MARGIN,
    bottom: layoutBounds.maxY - SCREEN_VIEW_MARGIN,
  });
}
