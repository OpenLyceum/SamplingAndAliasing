# Model — Sampling and Aliasing

Educator-facing description of what this simulation models. For the code, see
[implementation-notes.md](implementation-notes.md).

## Overview

A measurement taken at regular intervals cannot tell some frequencies apart. This simulation shows
the same rule in four settings: a filmed wheel, two sampled waves, a filtered signal, and stripes seen
through a grid. Students should leave able to

- predict when a filmed wheel seems to slow, stop or reverse;
- explain why one set of samples can fit several frequencies, and choose a second sampling rate that
  separates two of them;
- explain why a filter that removes high frequencies belongs *before* the sampler, and find settings
  where the order does not matter;
- relate coarse moiré bands to the difference between two fine patterns.

## The sampling rule

Samples taken at rate f_s are the same for the frequencies f and f + k f_s, for any whole number k.
The signed alias is the member of that family nearest zero:

f_alias = f − f_s · round(f / f_s), with −f_s/2 < f_alias ≤ f_s/2

At exactly half the sampling rate, +f_s/2 and −f_s/2 fit equally well. A cosine has the same samples at
f and −f, so for waves only |f_alias| matters.

## Wagon Wheel

| Quantity | Range | Start |
|---|---|---|
| Spokes N | 3 to 12 | 8 |
| Wheel rate f | 0 to 2 rev/s | 1.4 rev/s |
| Camera rate f_s | 2 to 30 frames/s | 12 frames/s |

The wheel looks the same after every 1/N of a turn, so the repeating event is a spoke passing, at
rate N f. The apparent rotation rate is the alias of N f at the camera rate, divided by N. At the
starting settings the wheel turns 42° per frame, the spokes are 45° apart, and the smallest turn that
fits is 3° backward. Painting one spoke makes the wheel repeat only once per turn, so N is replaced by 1.

"Smallest turn" is a rule of thumb for what viewers report, not a law of perception. At exactly half a
spacing per frame the simulation says that either direction fits.

The Slow setting runs the clock at one tenth speed. The display is itself a sampler: at normal speed the
fastest spoke passing is 24 Hz, under half of a typical 60 Hz refresh rate.

## Lookalike Waves

Waves A (1 to 12 Hz) and B (1 to 30 Hz) are unit cosines that both peak at t = 0. The two sampling rates
run from 4 to 30 Hz. B is a lookalike of A when f_A + f_B or f_A − f_B is a multiple of the rate. The
simulation decides by comparing the sample values themselves over one second.

The challenge is to choose a second rate that fails that test. Some do not help. For example, 2 Hz and
8 Hz are lookalikes at 10 Hz, and also at 5 Hz and 6 Hz; every other rate offered separates them.

## Filter First

| Quantity | Range | Start |
|---|---|---|
| Tone (amplitude 1) | 1 to 8 Hz | 3 Hz |
| Interference | 12 to 60 Hz | 22 Hz |
| Interference strength | 0 to 1 | 0.6 |
| Sampling rate | 20 to 130 Hz | 24 Hz |
| Filter cutoff f_c | 4 to 60 Hz | 8 Hz |

The filter multiplies a cosine's amplitude by the gain of a fourth-order Butterworth low-pass filter:

G(f) = 1 / √(1 + (f / f_c)⁸)

- **Filter, then sample:** the interference is reduced by G(f) at its true frequency, then folded.
- **Sample, then filter:** the interference is folded at full strength, then reduced by G(|f_alias|).

The RMS error compares each output with the wanted tone at the samples in one second. Errors that differ by less
than 0.01 count as the same. Filtering afterward is *not* always worse:

- With a sampling rate above twice the interference frequency nothing folds, and both orders agree.
- If the alias lands well above the cutoff, filtering afterward still removes it. Sampling 50 Hz at 90 Hz
  gives a 40 Hz alias, which a 10 Hz cutoff removes.
- If the cutoff also weakens the tone and the alias lands on the tone's own frequency, the alias can make
  up part of the loss, and sampling first can have the smaller error.

## Moiré

Vertical stripes 1 mm apart are covered by a grid of bars 0.80 to 1.25 mm apart, tilted by up to 15°.
Each pattern has a spatial frequency: a vector perpendicular to its lines with length 1/spacing. The
bands are the difference of the two vectors, and their spacing is 1/|k₁ − k₂|. Without a tilt this is the
sampling rule again: 10 lines/cm and 9.09 lines/cm give 0.91 bands/cm, or bands 11 mm apart.

Sliding the grid by one spacing moves the bands by one full band spacing, which magnifies small shifts.
A measurement within 10% of the calculated spacing counts as correct.

Measure the spacing straight across the bands. When they are slanted, a ruler along an edge gives a larger
number. If the distances along the horizontal and vertical rulers are a and b, then 1/d² = 1/a² + 1/b².

## Simplifications and assumptions

- Camera exposures are instantaneous, so there is no motion blur. A real camera needs a short exposure to
  show a clean reversal.
- After a wheel or camera rate changes, earlier frames in the film strip are drawn as though the new setting had
  always applied.
- Both waves have known, equal phase. With an unknown phase a set of samples fits even more waves.
- Filters change amplitude only. Real filters also delay a signal. The filter used after sampling has the
  same gain below half the sampling rate as the filter used before it.
- The curve through the output samples is the slowest wave that fits them.
- Moiré bands come from the lowest-order difference frequency. Fainter higher-order patterns also exist,
  but the range of grid spacings keeps them in the background.

## References

- C. E. Shannon, "Communication in the Presence of Noise," *Proceedings of the IRE* 37, 10–21 (1949).
- A. V. Oppenheim and R. W. Schafer, *Discrete-Time Signal Processing*, chapter on sampling of
  continuous-time signals.
- I. Amidror, *The Theory of the Moiré Phenomenon*.
