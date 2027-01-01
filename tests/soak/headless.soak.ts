/**
 * By-hand headless soak: npm run test:soak:headless (never in CI).
 *
 * List the screens exactly as main.ts builds them. The harness in
 * tests/helpers/headlessSoak.ts (template-owned) presses every control, sets every slider,
 * steps, switches screens, flips the color profile and locale, presses Reset All, and
 * fails when listener counts, node counts or retained heap rise after every round.
 *
 * Add `actions` for what only this sim can do (record/clear, add/remove objects) and
 * `exclude` for controls that must not be pressed headless.
 */

import { StringProperty } from "scenerystack/axon";
import { Tandem } from "scenerystack/tandem";
import { FilterFirstScreen } from "../../src/filter-first/FilterFirstScreen.js";
import { LookalikeWavesScreen } from "../../src/lookalike-waves/LookalikeWavesScreen.js";
import { MoireScreen } from "../../src/moire/MoireScreen.js";
import SamplingAndAliasingColors from "../../src/SamplingAndAliasingColors.js";
import { WagonWheelScreen } from "../../src/wagon-wheel/WagonWheelScreen.js";
import { describeHeadlessSoak } from "../helpers/headlessSoak.js";

describeHeadlessSoak({
  screens: () => [
    new WagonWheelScreen({ name: new StringProperty("Wagon Wheel"), tandem: Tandem.OPT_OUT }),
    new LookalikeWavesScreen({ name: new StringProperty("Lookalike Waves"), tandem: Tandem.OPT_OUT }),
    new FilterFirstScreen({ name: new StringProperty("Filter First"), tandem: Tandem.OPT_OUT }),
    new MoireScreen({ name: new StringProperty("Moiré"), tandem: Tandem.OPT_OUT }),
  ],
  tracked: () => ({ SamplingAndAliasingColors }),
});
