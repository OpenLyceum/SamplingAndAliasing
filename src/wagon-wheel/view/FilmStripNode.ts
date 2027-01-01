/**
 * FilmStripNode.ts
 *
 * The latest frames side by side, oldest on the left.
 */

import { HBox, Node, Rectangle, Text, VBox } from "scenerystack/scenery";
import { StringManager } from "../../i18n/StringManager.js";
import SamplingAndAliasingColors from "../../SamplingAndAliasingColors.js";
import { FILM_STRIP_LENGTH, FONTS } from "../../SamplingAndAliasingConstants.js";
import type { WagonWheelModel } from "../model/WagonWheelModel.js";
import { WheelNode } from "./WheelNode.js";

const FRAME_HEIGHT = 104;
const GAP = 6;

export class FilmStripNode extends HBox {
  private readonly model: WagonWheelModel;
  private readonly wheels: WheelNode[];

  public constructor(model: WagonWheelModel, width: number) {
    const strings = StringManager.getInstance().getWagonWheelStrings();
    const frameWidth = (width - GAP * (FILM_STRIP_LENGTH - 1)) / FILM_STRIP_LENGTH;
    const wheels: WheelNode[] = [];
    const frames: Node[] = [];
    for (let i = 0; i < FILM_STRIP_LENGTH; i++) {
      const wheel = new WheelNode(FRAME_HEIGHT / 2 - 9, model.spokeCountProperty, model.markSpokeProperty);
      wheel.x = frameWidth / 2;
      wheel.y = FRAME_HEIGHT / 2;
      wheels.push(wheel);
      const age = FILM_STRIP_LENGTH - 1 - i;
      frames.push(
        new VBox({
          spacing: 3,
          children: [
            new Node({
              children: [
                new Rectangle(0, 0, frameWidth, FRAME_HEIGHT, {
                  fill: SamplingAndAliasingColors.frameBackgroundColorProperty,
                  stroke:
                    age === 0
                      ? SamplingAndAliasingColors.accentColorProperty
                      : SamplingAndAliasingColors.graphGridColorProperty,
                  lineWidth: age === 0 ? 2 : 1,
                }),
                wheel,
              ],
            }),
            new Text(age === 0 ? strings.nowStringProperty : `\u2212${age}`, {
              font: FONTS.SMALL,
              fill: SamplingAndAliasingColors.textColorProperty,
              maxWidth: frameWidth,
            }),
          ],
        }),
      );
    }
    super({ spacing: GAP, align: "top", children: frames });
    this.model = model;
    this.wheels = wheels;
  }

  public update(): void {
    const latest = this.model.frameIndex;
    this.wheels.forEach((wheel, i) => {
      wheel.setAngle(this.model.frameAngle(latest - (FILM_STRIP_LENGTH - 1) + i));
    });
  }

  public override dispose(): void {
    for (const wheel of this.wheels) {
      wheel.dispose();
    }
    super.dispose();
  }
}
