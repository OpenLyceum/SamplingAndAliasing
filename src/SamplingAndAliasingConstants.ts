/**
 * SamplingAndAliasingConstants.ts
 *
 * Every named numeric constant shared across the simulation. Layout values are
 * in screen pixels; model values carry their units in the comments.
 */

import { Range } from "scenerystack/dot";
import { PhetFont } from "scenerystack/scenery-phet";
import SamplingAndAliasingNamespace from "./SamplingAndAliasingNamespace.js";

// ── Layout / chrome (screen pixels) ───────────────────────────────────────────

/** Margin between the screen edge and edge-anchored controls (e.g. Reset All). */
export const SCREEN_VIEW_MARGIN = 20;

/** Corner radius shared by control panels and dialogs. */
export const PANEL_CORNER_RADIUS = 6;

/** Width of the control panel on the right of every screen. */
export const CONTROL_PANEL_WIDTH = 236;

/** Vertical spacing between rows of a control panel. */
export const CONTROL_SPACING = 7;

export const FONTS = {
  TITLE: new PhetFont({ size: 14, weight: "bold" }),
  LABEL: new PhetFont(13),
  SMALL: new PhetFont(11),
} as const;

// ── Wagon Wheel ──────────────────────────────────────────────────────────────

// The fastest spoke passing is 12 × 2 = 24 Hz, below half of a 60 Hz display's refresh
// rate, so the "real" wheel is not itself aliased by the screen it is drawn on.
export const SPOKE_COUNT_RANGE = new Range(3, 12);
export const SPOKE_COUNT_DEFAULT = 8;
/** Wheel rotation rate (revolutions per second). */
export const WHEEL_RATE_RANGE = new Range(0, 2);
export const WHEEL_RATE_DEFAULT = 1.4;
/** Camera frame rate (frames per second). */
export const CAMERA_RATE_RANGE = new Range(2, 30);
export const CAMERA_RATE_DEFAULT = 12;
/** Simulation seconds per real second at the Slow setting. */
export const SLOW_MOTION_FACTOR = 0.1;
/** Frames shown in the film strip, the latest included. */
export const FILM_STRIP_LENGTH = 6;

// ── Lookalike Waves ──────────────────────────────────────────────────────────

/** Frequencies and sampling rates in whole hertz. */
export const WAVE_A_RANGE = new Range(1, 12);
export const WAVE_A_DEFAULT = 2;
export const WAVE_B_RANGE = new Range(1, 30);
export const WAVE_B_DEFAULT = 5;
export const WAVE_SAMPLING_RATE_RANGE = new Range(4, 30);
export const FIRST_RATE_DEFAULT = 10;
export const SECOND_RATE_DEFAULT = 10;
/** Most second samplings kept in the record. */
export const WAVE_TRIALS_CAPACITY = 4;

// ── Filter First ─────────────────────────────────────────────────────────────

/** Tone, interference, sampling rate and filter cutoff in whole hertz. */
export const TONE_RANGE = new Range(1, 8);
export const TONE_DEFAULT = 3;
export const INTERFERENCE_RANGE = new Range(12, 60);
export const INTERFERENCE_DEFAULT = 22;
/** Amplitude of the interference relative to the tone. */
export const INTERFERENCE_AMPLITUDE_RANGE = new Range(0, 1);
export const INTERFERENCE_AMPLITUDE_DEFAULT = 0.6;
/** The tone stays below half of the slowest sampling rate, so it is never aliased itself. */
export const FILTER_RATE_RANGE = new Range(20, 130);
export const FILTER_RATE_DEFAULT = 24;
export const CUTOFF_RANGE = new Range(4, 60);
export const CUTOFF_DEFAULT = 8;
/** Order of the Butterworth low-pass response. */
export const FILTER_ORDER = 4;
/** RMS errors closer than this are called the same. */
export const SAME_ERROR_TOLERANCE = 0.01;

// ── Moiré ────────────────────────────────────────────────────────────────────

/** Distance between stripes (mm). */
export const STRIPE_SPACING = 1;
/** Kept near the stripe spacing, so the difference frequency is the pattern the eye picks out. */
export const GRID_SPACING_RANGE = new Range(0.8, 1.25);
export const GRID_SPACING_DEFAULT = 1.1;
/** Tilt of the grid (degrees). */
export const GRID_ANGLE_RANGE = new Range(-15, 15);
export const GRID_ANGLE_DEFAULT = 0;
/** Shift of the grid as a fraction of its spacing. */
export const GRID_SHIFT_RANGE = new Range(0, 1);
/** Estimates of the distance between bands (mm). */
export const BAND_ESTIMATE_RANGE = new Range(1, 40);
export const BAND_ESTIMATE_DEFAULT = 5;
/** An estimate within this fraction of the calculated spacing counts as close. */
export const BAND_ESTIMATE_TOLERANCE = 0.1;
/** Size of the patch of stripes (mm) and its scale on screen (pixels per mm). */
export const PATCH_WIDTH = 58;
export const PATCH_HEIGHT = 40;
export const PATCH_SCALE = 12;

SamplingAndAliasingNamespace.register("SamplingAndAliasingConstants", {
  SCREEN_VIEW_MARGIN,
  PANEL_CORNER_RADIUS,
  CONTROL_PANEL_WIDTH,
});
