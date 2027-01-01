/**
 * Memory-leak regression suite (fleet standard).
 *
 * List every model/view object that links Properties, adds listeners, or owns child
 * nodes, with a factory that builds a fresh instance. The shared harness in
 * tests/helpers/memoryLeak.ts (template-owned) checks that each one is garbage
 * collected after dispose() and leaves no survivors across repeated cycles
 * (idempotentDispose: true also checks a second dispose()). Add sim-specific leak
 * tests below using forceGC().
 */

import { describe, expect, it, vi } from "vitest";
import { ChoiceCheck } from "../src/common/model/ChoiceCheck.js";
import { TimeModel } from "../src/common/TimeModel.js";
import { FilterFirstModel } from "../src/filter-first/model/FilterFirstModel.js";
import { LookalikeWavesModel } from "../src/lookalike-waves/model/LookalikeWavesModel.js";
import { WaveTrialsNode } from "../src/lookalike-waves/view/WaveTrialsNode.js";
import { MoireModel } from "../src/moire/model/MoireModel.js";
import { MoirePatchNode } from "../src/moire/view/MoirePatchNode.js";
import { WagonWheelModel } from "../src/wagon-wheel/model/WagonWheelModel.js";
import { FilmStripNode } from "../src/wagon-wheel/view/FilmStripNode.js";
import { WheelNode } from "../src/wagon-wheel/view/WheelNode.js";
import { describeDisposalLeaks } from "./helpers/memoryLeak.js";

// Long-lived models shared by the view factories, as a screen would provide them.
const wagonWheelModel = new WagonWheelModel();
const lookalikeWavesModel = new LookalikeWavesModel();
const moireModel = new MoireModel();

describeDisposalLeaks([
  { name: "ChoiceCheck", create: () => new ChoiceCheck<string>("a") },
  { name: "TimeModel", create: () => new TimeModel(), idempotentDispose: true },
  { name: "WagonWheelModel", create: () => new WagonWheelModel() },
  { name: "LookalikeWavesModel", create: () => new LookalikeWavesModel() },
  { name: "FilterFirstModel", create: () => new FilterFirstModel() },
  { name: "MoireModel", create: () => new MoireModel() },
  {
    name: "WheelNode",
    create: () => new WheelNode(50, wagonWheelModel.spokeCountProperty, wagonWheelModel.markSpokeProperty),
  },
  { name: "FilmStripNode", create: () => new FilmStripNode(wagonWheelModel, 600) },
  { name: "WaveTrialsNode", create: () => new WaveTrialsNode(lookalikeWavesModel, 600) },
  { name: "MoirePatchNode", create: () => new MoirePatchNode(moireModel) },
]);

describe("composed TimeModel disposal", () => {
  it("WagonWheelModel disposes its timer", () => {
    const model = new WagonWheelModel();
    const spy = vi.spyOn(model.timer, "dispose");
    model.dispose();
    expect(spy).toHaveBeenCalledOnce();
  });
});
