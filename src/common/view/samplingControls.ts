/**
 * samplingControls.ts
 *
 * Factories for the controls every screen's panel uses, so they share fonts,
 * colors, sizing and accessibility wiring.
 */

import type { Property, TReadOnlyProperty } from "scenerystack/axon";
import { Dimension2, type Range } from "scenerystack/dot";
import { type Node, Text, VBox } from "scenerystack/scenery";
import { NumberControl } from "scenerystack/scenery-phet";
import { type AquaRadioButtonGroupItem, Checkbox, VerticalAquaRadioButtonGroup } from "scenerystack/sun";
import SamplingAndAliasingColors from "../../SamplingAndAliasingColors.js";
import { CONTROL_PANEL_WIDTH, CONTROL_SPACING, FONTS } from "../../SamplingAndAliasingConstants.js";
import { FLAT_RECTANGULAR_BUTTON_OPTIONS } from "../SamplingAndAliasingButtonOptions.js";

/** Width available to content inside a control panel. */
const PANEL_CONTENT_WIDTH = CONTROL_PANEL_WIDTH - 24;

export type NumberControlSpec = {
  title: TReadOnlyProperty<string>;
  property: Property<number>;
  range: Range;
  delta: number;
  decimalPlaces: number;
  /** Pattern with a {{value}} placeholder, e.g. "{{value}} m/s". */
  valuePattern?: TReadOnlyProperty<string>;
  helpText: TReadOnlyProperty<string>;
  /** Name for assistive technology, when the visible title is ambiguous out of context. */
  accessibleName?: TReadOnlyProperty<string>;
  /** Arrow-key step of the slider; Shift moves by `delta`. Defaults to `delta`. */
  keyboardStep?: number;
};

export function createNumberControl(spec: NumberControlSpec): NumberControl {
  const keyboardStep = spec.keyboardStep ?? spec.delta;
  return new NumberControl(
    new Text(spec.title, {
      font: FONTS.LABEL,
      fill: SamplingAndAliasingColors.textColorProperty,
      maxWidth: PANEL_CONTENT_WIDTH * 0.6,
    }),
    spec.property,
    spec.range,
    {
      delta: spec.delta,
      layoutFunction: NumberControl.createLayoutFunction4({ verticalSpacing: 2 }),
      numberDisplayOptions: {
        decimalPlaces: spec.decimalPlaces,
        ...(spec.valuePattern ? { valuePattern: spec.valuePattern } : {}),
        textOptions: { font: FONTS.LABEL },
        maxWidth: PANEL_CONTENT_WIDTH * 0.4,
      },
      sliderOptions: {
        trackSize: new Dimension2(PANEL_CONTENT_WIDTH - 60, 3),
        thumbSize: new Dimension2(13, 22),
        keyboardStep,
        // NumberControl rounds slider values to delta, so nothing finer would register.
        shiftKeyboardStep: spec.delta,
        pageKeyboardStep: 5 * keyboardStep,
      },
      arrowButtonOptions: FLAT_RECTANGULAR_BUTTON_OPTIONS,
      accessibleName: spec.accessibleName ?? spec.title,
      accessibleHelpText: spec.helpText,
    },
  );
}

export function createCheckbox(
  property: Property<boolean>,
  label: TReadOnlyProperty<string>,
  helpText: TReadOnlyProperty<string>,
): Checkbox {
  const text = new Text(label, {
    font: FONTS.LABEL,
    fill: SamplingAndAliasingColors.textColorProperty,
    maxWidth: PANEL_CONTENT_WIDTH - 40,
  });
  return new Checkbox(property, text, {
    boxWidth: 16,
    checkboxColor: SamplingAndAliasingColors.textColorProperty,
    checkboxColorBackground: SamplingAndAliasingColors.panelBackgroundColorProperty,
    accessibleName: label,
    accessibleHelpText: helpText,
  });
}

export function createRadioGroup<T>(
  property: Property<T>,
  items: ReadonlyArray<{ value: T; label: TReadOnlyProperty<string> }>,
  accessibleName: TReadOnlyProperty<string>,
  helpText: TReadOnlyProperty<string>,
): VerticalAquaRadioButtonGroup<T> {
  const groupItems: AquaRadioButtonGroupItem<T>[] = items.map((item) => ({
    value: item.value,
    createNode: () =>
      new Text(item.label, {
        font: FONTS.LABEL,
        fill: SamplingAndAliasingColors.textColorProperty,
        maxWidth: PANEL_CONTENT_WIDTH - 30,
      }),
    options: { accessibleName: item.label },
  }));
  return new VerticalAquaRadioButtonGroup(property, groupItems, {
    spacing: 4,
    radioButtonOptions: { radius: 7 },
    accessibleName,
    accessibleHelpText: helpText,
  });
}

/** Bold section heading inside a panel. */
export function createHeading(label: TReadOnlyProperty<string>): Text {
  return new Text(label, {
    font: FONTS.TITLE,
    fill: SamplingAndAliasingColors.accentColorProperty,
    maxWidth: PANEL_CONTENT_WIDTH,
  });
}

/** Stacks panel rows with the shared spacing. */
export function panelColumn(children: Node[]): VBox {
  return new VBox({ spacing: CONTROL_SPACING, align: "left", children });
}
