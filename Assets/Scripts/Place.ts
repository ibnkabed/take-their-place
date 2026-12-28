import { Clock } from "./Clock";
import { Sound, SoundName } from "./Sound";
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

type Note = { who: string; line: string; voice: SoundName; seconds: number };

/** The same end for every place: what it was, what helps, and the way back. It is never said to be the illness itself. */
export function explain(stage: Stage, what: Note, helps: Note, button: vec3): void {
  const { words, clock, leave } = stage;
  words.say(what.who + ", it may be like this", what.line, what.voice);
  clock.after(what.seconds + 1.2, () => {
    words.say(helps.who, helps.line, helps.voice);
    clock.after(helps.seconds, () => words.offer("Back to the house", button, 18, leave));
  });
}

/** Where the wearer is looking, from the head: the point on the upright plane at this distance ahead. */
export function gazeAt(stage: Stage, z: number): vec3 | null {
  const root = stage.root.getTransform().getInvertedWorldTransform();
  const head = stage.camera.getTransform();
  const from = root.multiplyPoint(head.getWorldPosition()), along = root.multiplyDirection(head.back);
  if (along.z > -0.05) return null;
  return from.add(along.uniformScale((z - from.z) / along.z));
}
