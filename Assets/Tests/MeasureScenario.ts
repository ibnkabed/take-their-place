import { Scenario } from "Leaf.lspkg/Scenarios/scenario/Scenario";
import { ScenarioConfig } from "Leaf.lspkg/Scenarios/scenario/ScenarioConfig";
import { Pose, POSES } from "./Poses";
import { enter } from "./Visits";
import { Wearer } from "./Wearer";

/** Long enough for a face to go or come back. */
const SETTLE = 0.9;
type Note = (pose: string, item: string, there: boolean) => void;
type Measure = (w: Wearer, poses: Pose[], note: Note) => Promise<void>;

const at = (w: Wearer, pose: Pose) => w.look(pose.look![0], pose.look![1], pose.look![2]);

const dinner: Measure = async (w, poses, note) => {
  await enter(w, 1);
  await w.wait(1);
  const plate = w.find("Plate"), foods = plate.children.filter((c) => /\d$/.test(c.name));
  for (const pose of poses) {
    plate.getTransform().setLocalRotation(quat.angleAxis((pose.turn! * Math.PI) / 180, vec3.up()));
    await at(w, pose);
    await w.wait(SETTLE);
    for (const food of foods) note(pose.name, food.name, food.enabled);
  }
};

const photos: Measure = async (w, poses, note) => {
  await enter(w, 2);
  for (const pose of poses) {
    await at(w, pose);
    await w.wait(SETTLE);
    for (const face of ["Boy", "Aunt", "Nora", "Grandpa"]) note(pose.name, face, w.shown(w.part(w.find(face), "Gone")) < 0.5);
  }
};

const tea: Measure = async (w, poses, note) => {
  const paths: { [name: string]: [number, (k: number) => vec3] } = {
    straight: [2.5, (k) => new vec3(-17 * k, 0, -16 * k)],
    slow: [7, (k) => new vec3(-17 * k, 0, -16 * k)],
    round: [4, (k) => new vec3(-17 * k + Math.sin(k * Math.PI) * 5, 0, -16 * k + Math.sin(k * Math.PI) * 6)],
  };
  for (const pose of poses) {
    const [seconds, path] = paths[pose.name], spilt = () => w.find("Puddle").enabled;
    await enter(w, 3);
    await w.look(0, -24, -64);
    await w.wait(1);
    note(pose.name, "before", spilt());
    await w.carry("Grip", seconds, path);
    note(pose.name, "one handle", spilt());
    await w.reads("two handles");
    await w.carry("SteadyGrip", seconds, path);
    note(pose.name, "two handles", spilt());
  }
};

const tv: Measure = async (w, poses, note) => {
  await enter(w, 4);
  await w.reads("Turn the TV down", 15);
  let loud = true;
  for (const pose of poses) {
    if (pose.loud !== loud) {
      await w.look(20, -18, -100);
      await w.pinch("Volume");
      loud = !loud;
    }
    await at(w, pose);
    await w.wait(1.5);
    note(pose.name, "words", w.line().includes("I read my story"));
  }
};

const family: Measure = async (w, poses, note) => {
  await enter(w, 5);
  await w.look(0, -12, -80);
  // Understood: it can be told from the words that this is about tea.
  const hear = (i: number) => note(poses[i].name, "words", /\btea\b/i.test(w.line()));
  await w.reads("Maya:");
  hear(0);
  await w.reads("Ben:");
  hear(1);
  await w.pinch("Card");
  await w.reads("Maya:");
  hear(2);
  await w.choose("Yes");
  await w.reads("Lovely");
  hear(3);
};

const hall: Measure = async (w, poses, note) => {
  await enter(w, 6);
  await w.look(0, -40, -150);
  await w.choose("Walk to the door");
  await w.reads("Point at it");
  let touched = false;
  for (const pose of poses) {
    if (pose.touched && !touched) {
      await w.look(0, -40, -150);
      await w.pinch("Dark");
      touched = true;
    }
    await at(w, pose);
    await w.wait(0.3);
    note(pose.name, "hole", w.find("Hole").enabled);
  }
};

const living: Measure = async (w, poses, note) => {
  await enter(w, 7);
  let back = false;
  for (const pose of poses) {
    if (pose.back && !back) {
      await w.look(-46, -60, -220);
      await w.reads("to the right");
      await w.look(42, -55, -205);
      await w.reads("look ahead again");
      await w.look(0, -22, -100);
      await w.reads("the whole time");
      await w.wait(2);
      back = true;
    }
    await at(w, pose);
    await w.wait(SETTLE);
    for (const side of ["Ball", "Noah"]) note(pose.name, side, w.shown(w.part(w.part(w.find("Living"), side), "Look")) > 0.5);
  }
};

const ALL: { [scene: string]: Measure } = { dinner, photos, tea, tv, family, hall, living };

/** Writes down what is really there at each pose. It does not know the right answers: measure/score.py has them. */
@component
export class MeasureScenario extends Scenario {
  async run(config?: ScenarioConfig): Promise<void> {
    const w = new Wearer(false), scene = config!.getOrThrow("room"), only = config!.getOrThrow("only");
    await w.reads("Someone lives in every room");
    print("MEASURE start " + scene);
    await ALL[scene](w, POSES[scene].filter((p) => !only || p.name === only), (pose, item, there) => print("MEASURE " + JSON.stringify({ scene, pose, item, there })));
    print("MEASURE done " + scene);
  }
}
