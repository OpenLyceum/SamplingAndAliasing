/**
 * ChoiceCheck.ts
 *
 * A multiple-choice answer that is judged only when the student asks. The
 * submitted answer is kept apart from the live radio-button choice, so changing
 * the choice afterward cannot change a result that is already on display.
 */

import { Property } from "scenerystack/axon";

export class ChoiceCheck<T> {
  /** The radio button that is selected now. */
  public readonly choiceProperty: Property<T>;

  /** The answer submitted for the current settings, or null before checking. */
  public readonly submittedProperty: Property<T | null>;

  public constructor(initialChoice: T) {
    this.choiceProperty = new Property<T>(initialChoice);
    this.submittedProperty = new Property<T | null>(null);
  }

  public submit(): void {
    this.submittedProperty.value = this.choiceProperty.value;
  }

  /** Withdraws the submitted answer, for when the settings it referred to have changed. */
  public clear(): void {
    this.submittedProperty.value = null;
  }

  public reset(): void {
    this.choiceProperty.reset();
    this.submittedProperty.reset();
  }

  public dispose(): void {
    this.choiceProperty.dispose();
    this.submittedProperty.dispose();
  }
}
