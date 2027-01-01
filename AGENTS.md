# AGENTS.md — Sampling and Aliasing

Sim-specific context for AI assistants. General SceneryStack guidance: [OpenLyceum/.github/AGENTS.md](https://github.com/OpenLyceum/.github/blob/main/AGENTS.md).
Physics for educators: [doc/model.md](doc/model.md). Architecture, design decisions and test coverage: [doc/implementation-notes.md](doc/implementation-notes.md).

## Project

Sampling and Aliasing (`sampling-and-aliasing`) has four screens: Wagon Wheel, Lookalike Waves, Filter First, and Moiré. All four show one rule: samples at rate f_s cannot tell f from f + k f_s.

## Key files

| File | Purpose |
|---|---|
| `src/SamplingAndAliasingConstants.ts` | Ranges, defaults and tolerances |
| `src/common/model/aliasing.ts` | The folding rule |
| `src/common/model/ChoiceCheck.ts` | Live choice and submitted answer |
| `src/common/view/samplingControls.ts` | Shared slider, checkbox and radio factories |
| `src/common/view/SignalGraphNode.ts` | Graph frame that screens add curves and dots to |
| `src/wagon-wheel/model/WagonWheelModel.ts` | Wheel, camera frames and apparent motion |
| `src/lookalike-waves/model/LookalikeWavesModel.ts` | Sample comparison and trial record |
| `src/filter-first/model/FilterFirstModel.ts` | Both processing orders in closed form |
| `src/moire/model/MoireModel.ts` | Band frequency and measurement verdict |

## Traps

- **Check `isAtNyquist` before naming a direction.** `foldSigned` returns +f_s/2 at the tie, which is not evidence of forward motion.
- **Fold the spoke-passing rate, not the wheel rate.** It is wheel rate / `spacingProperty`, and a painted spoke makes the spacing one full turn.
- **Keep the real wheel below the display's limit.** Raising the maximum of N × wheel rate above about 24 Hz makes the "real" wheel alias on a 60 Hz screen.
- **Don't say filtering afterward always fails.** It works when nothing folds or when the alias lands above the cutoff.
- **Keep wave frequencies and rates whole.** The comparisons use exactly one second of samples.
- **Positive angles are clockwise**, because y points down. This holds for the wheel and the moiré grid.
- **Clear a verdict when a setting it depends on changes**, and add any new setting to that list.
- The Simulation preferences tab is empty; `SamplingAndAliasingPreferencesNode` gives its content 1 × 1 bounds so keyboard focus highlights do not assert.

## Accessibility

- The Filter First summary describes the outputs only while they are shown, so it does not reveal the answer.
- The Moiré summary gives the band distances along both rulers, which is what a sighted student reads off the picture.
- The step buttons move by one camera frame, have their own names, and describe the change.

## Testing

Run the unit and leak tests with `npm test`, and fuzz with a few seeds: `FUZZ_SEED=n FUZZ_PORT=<free port> npm run test:fuzz:quick`.

## Compliance carve-outs

None yet.
