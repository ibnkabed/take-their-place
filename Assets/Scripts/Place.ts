import { Clock } from "./Clock";
import { Sound } from "./Sound";
import { WordsUI } from "./WordsUI";

/** What every place in the home receives when the wearer enters it. */
export type Stage = {
  root: SceneObject;
  camera: SceneObject;
  material: Material;
  clock: Clock;
  words: WordsUI;
  sound: Sound;
  /** Ends the scene and brings the small home back. */
  leave: () => void;
};

/** One place in the home. It happens to the wearer first, then what was missed, then what helps. */
export interface Place {
  readonly name: string;
  enter(stage: Stage): void;
  update(dt: number): void;
  /** Returns what it built. The caller hides it at once and destroys it a little later. */
  exit(): SceneObject;
}
