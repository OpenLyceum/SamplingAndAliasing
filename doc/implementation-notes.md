# Implementation notes — Sampling and Aliasing

Developer-facing notes for `sampling-and-aliasing`. The physics and every configured number are described
for educators in [model.md](model.md).

## Architecture

```
src/
  common/model/aliasing.ts      foldSigned, foldedFrequency, isAtNyquist, cosineAt
  common/model/ChoiceCheck.ts   a multiple-choice answer with a separate submitted copy
  common/view/                  graph frame, legend, control factories, feedback text
  common/TimeModel.ts           play/pause and speed (Wagon Wheel only)
  wagon-wheel/                  WagonWheelModel; wheel, turn arcs, film strip
  lookalike-waves/              LookalikeWavesModel; SampledWavesNode ×2, trial record
  filter-first/                 FilterFirstModel; SampledSignalNode ×3, SpectrumNode ×3
  moire/                        MoireModel; stripes, grid, band lines and rulers
```

- Only Wagon Wheel has a clock. The other screens are static functions of their settings, so their models
  have no `step`.
- Each screen has a `*Descriptions.ts` module (except where no text is shared) that builds localized feedback
  once for the panel, the spoken response and the screen summary.

## Key design decisions

- **One folding function.** `foldSigned` works on the fractional part of f/f_s with a relative tolerance, so
  multiples of the rate give exactly 0 and the tie at half the rate is recognized in spite of rounding.
  Callers must use `isAtNyquist` before giving a direction.
- **Frames come from a whole-number index.** `WagonWheelModel.frameAngle(n)` uses n/f_s. Nothing accumulates
  per frame, so the video does not depend on the display's frame rate. Changing a rate restarts the clock but
  carries the wheel's orientation over in `startAngle`.
- **Closed-form signals.** Filter First stores a signal as two (frequency, amplitude) pairs. No stage is
  computed from a finely sampled array, which would itself be open to aliasing.
- **Verdicts come from the evidence.** Lookalike Waves compares sample values. The tests check that result
  against the f_A ± f_B rule for every combination the sliders allow.
- **A verdict never outlives its settings.** `ChoiceCheck.submittedProperty`, `latestTrialProperty` and
  `submittedEstimateProperty` become null when a setting they depend on changes. The moiré grid shift does not
  change the band spacing, so it leaves the verdict in place.
- **Whole hertz.** One second of samples is then a complete period of every signal. Non-integer frequencies would
  make the match count and the RMS error depend on the window.
- **Fixed wheel bounds.** `WheelNode` and `TurnArcsNode` set `localBounds`. Turning spokes change their bounding
  box, which would otherwise shift the layout on every frame.
- **Slider steps.** `NumberControl` rounds to `delta`, so `shiftKeyboardStep` is `delta` and `keyboardStep` is
  the same or larger.
- **Lifetime.** Panels, graphs and screen views live as long as the sim and have no `dispose`. Nodes that define
  one (`WheelNode`, `FilmStripNode`, `WaveTrialsNode`, `MoirePatchNode`) are in the leak suite.

## Testing

- `tests/**/model/*.test.ts` covers the folding rule, lookalike pairs, both filter orders and band spacing,
  mostly by sweeping the whole range of the controls.
- `tests/memory-leak.test.ts` covers the models and the disposable nodes.
- Fuzz with a free port: `FUZZ_SEED=n FUZZ_PORT=5299 npm run test:fuzz:quick`.
