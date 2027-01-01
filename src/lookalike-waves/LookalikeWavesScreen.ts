/**
 * LookalikeWavesScreen.ts
 *
 * The top-level Screen component. It wires together the model and view
 * factories and passes screen-level options (name, background color, tandem)
 * to the parent Screen class.
 *
 * Registered in the screens array in src/main.ts. Its home-screen and navigation-bar
 * icons come from createLookalikeWavesIcon() in src/common/SamplingAndAliasingScreenIcons.ts.
 */
import { type EmptySelfOptions, optionize } from "scenerystack/phet-core";
import type { ScreenOptions } from "scenerystack/sim";
import { Screen } from "scenerystack/sim";
import type { Tandem } from "scenerystack/tandem";
import { createLookalikeWavesIcon } from "../common/SamplingAndAliasingScreenIcons.js";
import SamplingAndAliasingColors from "../SamplingAndAliasingColors.js";
import { LookalikeWavesModel } from "./model/LookalikeWavesModel.js";
import { LookalikeWavesKeyboardHelpContent } from "./view/LookalikeWavesKeyboardHelpContent.js";
import { LookalikeWavesScreenView } from "./view/LookalikeWavesScreenView.js";

// Require tandem to be explicit — accidental omission would break PhET-iO.
type LookalikeWavesScreenOptions = ScreenOptions & { tandem: Tandem };

export class LookalikeWavesScreen extends Screen<LookalikeWavesModel, LookalikeWavesScreenView> {
  public constructor(options: LookalikeWavesScreenOptions) {
    super(
      // Model factory — called once when the screen is first shown
      () => new LookalikeWavesModel(),
      // View factory — receives the model instance
      (model) =>
        new LookalikeWavesScreenView(model, {
          tandem: options.tandem.createTandem("view"),
        }),
      optionize<LookalikeWavesScreenOptions, EmptySelfOptions, ScreenOptions>()(
        {
          backgroundColorProperty: SamplingAndAliasingColors.backgroundColorProperty,
          createKeyboardHelpNode: () => new LookalikeWavesKeyboardHelpContent(),
          homeScreenIcon: createLookalikeWavesIcon(),
          navigationBarIcon: createLookalikeWavesIcon(),
        },
        options,
      ),
    );
  }
}
