/**
 * MoireScreen.ts
 *
 * The top-level Screen component. It wires together the model and view
 * factories and passes screen-level options (name, background color, tandem)
 * to the parent Screen class.
 *
 * Registered in the screens array in src/main.ts. Its home-screen and navigation-bar
 * icons come from createMoireIcon() in src/common/SamplingAndAliasingScreenIcons.ts.
 */
import { type EmptySelfOptions, optionize } from "scenerystack/phet-core";
import type { ScreenOptions } from "scenerystack/sim";
import { Screen } from "scenerystack/sim";
import type { Tandem } from "scenerystack/tandem";
import { createMoireIcon } from "../common/SamplingAndAliasingScreenIcons.js";
import SamplingAndAliasingColors from "../SamplingAndAliasingColors.js";
import { MoireModel } from "./model/MoireModel.js";
import { MoireKeyboardHelpContent } from "./view/MoireKeyboardHelpContent.js";
import { MoireScreenView } from "./view/MoireScreenView.js";

// Require tandem to be explicit — accidental omission would break PhET-iO.
type MoireScreenOptions = ScreenOptions & { tandem: Tandem };

export class MoireScreen extends Screen<MoireModel, MoireScreenView> {
  public constructor(options: MoireScreenOptions) {
    super(
      // Model factory — called once when the screen is first shown
      () => new MoireModel(),
      // View factory — receives the model instance
      (model) =>
        new MoireScreenView(model, {
          tandem: options.tandem.createTandem("view"),
        }),
      optionize<MoireScreenOptions, EmptySelfOptions, ScreenOptions>()(
        {
          backgroundColorProperty: SamplingAndAliasingColors.backgroundColorProperty,
          createKeyboardHelpNode: () => new MoireKeyboardHelpContent(),
          homeScreenIcon: createMoireIcon(),
          navigationBarIcon: createMoireIcon(),
        },
        options,
      ),
    );
  }
}
