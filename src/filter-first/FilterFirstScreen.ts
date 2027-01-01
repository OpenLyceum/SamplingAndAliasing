/**
 * FilterFirstScreen.ts
 *
 * The top-level Screen component. It wires together the model and view
 * factories and passes screen-level options (name, background color, tandem)
 * to the parent Screen class.
 *
 * Registered in the screens array in src/main.ts. Its home-screen and navigation-bar
 * icons come from createFilterFirstIcon() in src/common/SamplingAndAliasingScreenIcons.ts.
 */
import { type EmptySelfOptions, optionize } from "scenerystack/phet-core";
import type { ScreenOptions } from "scenerystack/sim";
import { Screen } from "scenerystack/sim";
import type { Tandem } from "scenerystack/tandem";
import { createFilterFirstIcon } from "../common/SamplingAndAliasingScreenIcons.js";
import SamplingAndAliasingColors from "../SamplingAndAliasingColors.js";
import { FilterFirstModel } from "./model/FilterFirstModel.js";
import { FilterFirstKeyboardHelpContent } from "./view/FilterFirstKeyboardHelpContent.js";
import { FilterFirstScreenView } from "./view/FilterFirstScreenView.js";

// Require tandem to be explicit — accidental omission would break PhET-iO.
type FilterFirstScreenOptions = ScreenOptions & { tandem: Tandem };

export class FilterFirstScreen extends Screen<FilterFirstModel, FilterFirstScreenView> {
  public constructor(options: FilterFirstScreenOptions) {
    super(
      // Model factory — called once when the screen is first shown
      () => new FilterFirstModel(),
      // View factory — receives the model instance
      (model) =>
        new FilterFirstScreenView(model, {
          tandem: options.tandem.createTandem("view"),
        }),
      optionize<FilterFirstScreenOptions, EmptySelfOptions, ScreenOptions>()(
        {
          backgroundColorProperty: SamplingAndAliasingColors.backgroundColorProperty,
          createKeyboardHelpNode: () => new FilterFirstKeyboardHelpContent(),
          homeScreenIcon: createFilterFirstIcon(),
          navigationBarIcon: createFilterFirstIcon(),
        },
        options,
      ),
    );
  }
}
