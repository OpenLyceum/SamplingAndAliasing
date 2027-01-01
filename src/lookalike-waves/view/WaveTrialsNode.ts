/**
 * WaveTrialsNode.ts
 *
 * The most recent second samplings, one line each, oldest first.
 */

import { Multilink } from "scenerystack/axon";
import { StringUtils } from "scenerystack/phetcommon";
import { Text, VBox } from "scenerystack/scenery";
import { StringManager } from "../../i18n/StringManager.js";
import SamplingAndAliasingColors from "../../SamplingAndAliasingColors.js";
import { FONTS, WAVE_TRIALS_CAPACITY } from "../../SamplingAndAliasingConstants.js";
import type { LookalikeWavesModel } from "../model/LookalikeWavesModel.js";

export class WaveTrialsNode extends VBox {
  private readonly disposeWaveTrialsNode: () => void;

  public constructor(model: LookalikeWavesModel, width: number) {
    const strings = StringManager.getInstance().getLookalikeWavesStrings();
    const heading = new Text(strings.recordStringProperty, {
      font: FONTS.TITLE,
      fill: SamplingAndAliasingColors.textColorProperty,
      maxWidth: width,
    });
    const rows = Array.from(
      { length: WAVE_TRIALS_CAPACITY },
      () => new Text("", { font: FONTS.LABEL, maxWidth: width }),
    );
    super({ align: "left", spacing: 4, children: [heading, ...rows] });

    const multilink = Multilink.multilink(
      [
        model.trials.lengthProperty,
        model.latestTrialProperty,
        strings.noRecordStringProperty,
        strings.rowSeparatedPatternStringProperty,
        strings.rowAlikePatternStringProperty,
      ],
      (_length, _latest, noRecord, separatedPattern, alikePattern) => {
        rows.forEach((row, index) => {
          const trial = model.trials[index];
          row.string = trial
            ? StringUtils.fillIn(trial.result === "separated" ? separatedPattern : alikePattern, {
                a: trial.waveA,
                b: trial.waveB,
                first: trial.firstRate,
                second: trial.secondRate,
              })
            : index === 0
              ? noRecord
              : "";
          row.fill =
            trial?.result === "separated"
              ? SamplingAndAliasingColors.successColorProperty
              : trial
                ? SamplingAndAliasingColors.warningColorProperty
                : SamplingAndAliasingColors.textColorProperty;
        });
      },
    );
    this.disposeWaveTrialsNode = () => {
      multilink.dispose();
      for (const node of [heading, ...rows]) {
        node.dispose();
      }
    };
  }

  public override dispose(): void {
    this.disposeWaveTrialsNode();
    super.dispose();
  }
}
