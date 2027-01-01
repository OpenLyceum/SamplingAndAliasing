/**
 * WagonWheelScreen.ts
 *
 * The top-level Screen component. It wires together the model and view
 * factories and passes screen-level options (name, background color, tandem)
 * to the parent Screen class.
 *
 * Registered in the screens array in src/main.ts. Its home-screen and navigation-bar
 * icons come from createWagonWheelIcon() in src/common/SamplingAndAliasingScreenIcons.ts.
 */
import { type EmptySelfOptions, optionize } from "scenerystack/phet-core";
import type { ScreenOptions } from "scenerystack/sim";
import { Screen } from "scenerystack/sim";
import type { Tandem } from "scenerystack/tandem";
import { createWagonWheelIcon } from "../common/SamplingAndAliasingScreenIcons.js";
import SamplingAndAliasingColors from "../SamplingAndAliasingColors.js";
import { WagonWheelModel } from "./model/WagonWheelModel.js";
import { WagonWheelKeyboardHelpContent } from "./view/WagonWheelKeyboardHelpContent.js";
import { WagonWheelScreenView } from "./view/WagonWheelScreenView.js";

// Require tandem to be explicit — accidental omission would break PhET-iO.
type WagonWheelScreenOptions = ScreenOptions & { tandem: Tandem };

export class WagonWheelScreen extends Screen<WagonWheelModel, WagonWheelScreenView> {
  public constructor(options: WagonWheelScreenOptions) {
    super(
      // Model factory — called once when the screen is first shown
      () => new WagonWheelModel(),
      // View factory — receives the model instance
      (model) =>
        new WagonWheelScreenView(model, {
          tandem: options.tandem.createTandem("view"),
        }),
      optionize<WagonWheelScreenOptions, EmptySelfOptions, ScreenOptions>()(
        {
          backgroundColorProperty: SamplingAndAliasingColors.backgroundColorProperty,
          createKeyboardHelpNode: () => new WagonWheelKeyboardHelpContent(),
          homeScreenIcon: createWagonWheelIcon(),
          navigationBarIcon: createWagonWheelIcon(),
        },
        options,
      ),
    );
  }
}
