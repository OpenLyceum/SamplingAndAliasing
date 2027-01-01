/**
 * SamplingAndAliasingColors.ts
 *
 * Defines all dynamic colors for the simulation using ProfileColorProperty.
 *
 * Each color has two profiles:
 *   - "default"   — used in standard (dark) mode
 *   - "projector" — used when the user enables Projector Mode in Preferences
 *
 * SceneryStack switches profiles automatically; no manual toggling is needed.
 *
 * ── Usage ─────────────────────────────────────────────────────────────────────
 * Import SamplingAndAliasingColors and pass properties directly to Node's fillProperty or
 * strokeProperty options:
 *
 *   import SamplingAndAliasingColors from "../../SamplingAndAliasingColors.js";
 *
 *   new Rectangle( 0, 0, 100, 50, {
 *     fillProperty: SamplingAndAliasingColors.backgroundColorProperty,
 *   });
 *
 * ── How to add a color ────────────────────────────────────────────────────────
 * Add a new ProfileColorProperty entry to the SamplingAndAliasingColors object below.
 * Always provide both "default" and "projector" values.
 */
import { ProfileColorProperty } from "scenerystack/scenery";
import SamplingAndAliasingNamespace from "./SamplingAndAliasingNamespace.js";

const SamplingAndAliasingColors = {
  /**
   * Background color for the simulation screen.
   * Deep navy in default mode; white in projector mode.
   */
  backgroundColorProperty: new ProfileColorProperty(SamplingAndAliasingNamespace, "background", {
    default: "#1a1a2e",
    projector: "#ffffff",
  }),

  /**
   * Primary accent color for highlights, selected items, and key UI elements.
   * Sky blue in default mode; dark navy in projector mode.
   */
  accentColorProperty: new ProfileColorProperty(SamplingAndAliasingNamespace, "accent", {
    default: "#4fc3f7",
    projector: "#1a1a2e",
  }),

  /**
   * Background fill for control panels and dialogs.
   * Deep blue in default mode; light gray in projector mode.
   */
  panelBackgroundColorProperty: new ProfileColorProperty(SamplingAndAliasingNamespace, "panelBackground", {
    default: "#16213e",
    projector: "#f5f5f5",
  }),

  /**
   * Border/stroke color for control panels and dialogs.
   * Teal-navy in default mode; medium gray in projector mode.
   */
  panelBorderColorProperty: new ProfileColorProperty(SamplingAndAliasingNamespace, "panelBorder", {
    default: "#0f3460",
    projector: "#999999",
  }),

  /**
   * Text color for labels, readouts, and general UI text.
   * Near-white in default mode; near-black in projector mode.
   */
  textColorProperty: new ProfileColorProperty(SamplingAndAliasingNamespace, "text", {
    default: "#e0e0e0",
    projector: "#1a1a1a",
  }),

  // ── Play area ─────────────────────────────────────────────────────────────────

  /** Rim, hub and spokes of a wheel. */
  wheelColorProperty: new ProfileColorProperty(SamplingAndAliasingNamespace, "wheel", {
    default: "#cfd8dc",
    projector: "#37474f",
  }),

  /** The one painted spoke. */
  paintedSpokeColorProperty: new ProfileColorProperty(SamplingAndAliasingNamespace, "paintedSpoke", {
    default: "#ff8a65",
    projector: "#d84315",
  }),

  /** Spokes as they were in the previous frame. */
  previousFrameColorProperty: new ProfileColorProperty(SamplingAndAliasingNamespace, "previousFrame", {
    default: "#5c6b8a",
    projector: "#b0bec5",
  }),

  /** Background of the video and the film strip. */
  frameBackgroundColorProperty: new ProfileColorProperty(SamplingAndAliasingNamespace, "frameBackground", {
    default: "#0d1526",
    projector: "#eceff1",
  }),

  /** Arc showing the true turn between frames. */
  trueTurnColorProperty: new ProfileColorProperty(SamplingAndAliasingNamespace, "trueTurn", {
    default: "#4fc3f7",
    projector: "#0277bd",
  }),

  /** Arc showing the smallest turn that fits. */
  apparentTurnColorProperty: new ProfileColorProperty(SamplingAndAliasingNamespace, "apparentTurn", {
    default: "#ffb74d",
    projector: "#bf360c",
  }),

  /** Wave A, and the wanted tone. */
  waveAColorProperty: new ProfileColorProperty(SamplingAndAliasingNamespace, "waveA", {
    default: "#4fc3f7",
    projector: "#0277bd",
  }),

  /** Wave B, and the interference. */
  waveBColorProperty: new ProfileColorProperty(SamplingAndAliasingNamespace, "waveB", {
    default: "#ffb74d",
    projector: "#bf360c",
  }),

  /** Outline that lifts samples off the curves. */
  sampleStrokeColorProperty: new ProfileColorProperty(SamplingAndAliasingNamespace, "sampleStroke", {
    default: "#1a1a2e",
    projector: "#ffffff",
  }),

  /** Input and output signals on the Filter First screen. */
  outputColorProperty: new ProfileColorProperty(SamplingAndAliasingNamespace, "output", {
    default: "#aed581",
    projector: "#33691e",
  }),

  /** Gain curve of the low-pass filter. */
  filterGainColorProperty: new ProfileColorProperty(SamplingAndAliasingNamespace, "filterGain", {
    default: "#ce93d8",
    projector: "#6a1b9a",
  }),

  /** Background of a graph. */
  graphBackgroundColorProperty: new ProfileColorProperty(SamplingAndAliasingNamespace, "graphBackground", {
    default: "#0d1526",
    projector: "#fafafa",
  }),

  /** Grid lines of a graph. */
  graphGridColorProperty: new ProfileColorProperty(SamplingAndAliasingNamespace, "graphGrid", {
    default: "#2c3a57",
    projector: "#dddddd",
  }),

  /** Frame and axis lines of a graph. */
  graphAxisColorProperty: new ProfileColorProperty(SamplingAndAliasingNamespace, "graphAxis", {
    default: "#8a97b1",
    projector: "#555555",
  }),

  /** Light background behind the stripes. */
  patchColorProperty: new ProfileColorProperty(SamplingAndAliasingNamespace, "patch", {
    default: "#f5f5f5",
    projector: "#ffffff",
  }),

  /** Dark stripes being sampled. */
  stripeColorProperty: new ProfileColorProperty(SamplingAndAliasingNamespace, "stripe", {
    default: "#263238",
    projector: "#263238",
  }),

  /** Bars of the sampling grid. */
  gridBarColorProperty: new ProfileColorProperty(SamplingAndAliasingNamespace, "gridBar", {
    default: "#0d47a1",
    projector: "#0d47a1",
  }),

  /** Line along the middle of a bright band. */
  bandLineColorProperty: new ProfileColorProperty(SamplingAndAliasingNamespace, "bandLine", {
    default: "#d50000",
    projector: "#d50000",
  }),

  /** Status text for a correct answer. */
  successColorProperty: new ProfileColorProperty(SamplingAndAliasingNamespace, "success", {
    default: "#aed581",
    projector: "#33691e",
  }),

  /** Status text for an answer to reconsider. */
  warningColorProperty: new ProfileColorProperty(SamplingAndAliasingNamespace, "warning", {
    default: "#ffb74d",
    projector: "#bf360c",
  }),

  // ── Light control surfaces ───────────────────────────────────────────────────
  // White chrome (combo boxes, flat push buttons, editable input fields) stays light
  // in both profiles; its text stays dark. Same values in default and projector mode,
  // but defined here so every color lives in one themeable place.

  /** Fill of light control surfaces: combo-box button/list, editable input fields. */
  controlSurfaceColorProperty: new ProfileColorProperty(SamplingAndAliasingNamespace, "controlSurface", {
    default: "#ffffff",
    projector: "#ffffff",
  }),

  /** Fill of a disabled control surface (grayed-out editable input field). */
  controlSurfaceDisabledColorProperty: new ProfileColorProperty(
    SamplingAndAliasingNamespace,
    "controlSurfaceDisabled",
    {
      default: "#cccccc",
      projector: "#cccccc",
    },
  ),

  /** Text on light control surfaces: combo items, flat-button labels, field values, preferences. */
  controlSurfaceTextColorProperty: new ProfileColorProperty(SamplingAndAliasingNamespace, "controlSurfaceText", {
    default: "#1a1a1a",
    projector: "#1a1a1a",
  }),
};

export default SamplingAndAliasingColors;
