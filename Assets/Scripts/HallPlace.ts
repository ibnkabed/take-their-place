import { Interactable } from "InteractionKit.lspkg/Components/Interaction/Interactable/Interactable";
import { explain, Place, Stage } from "./Place";
import { box, boxCollider, child, lathe } from "./Shapes";

const FLOOR = -112;
/** The dark rug, from the wearer's start: how far away it begins and ends, and half its width. */
const NEAR = -235, END = -335, HALF = 34;
/** She calls from the lit room at the end. */
const ELENA = new vec3(0, 10, -500);
const WOOD = new vec4(0.86, 0.68, 0.46, 1), DOOR = new vec4(0.95, 0.85, 0.65, 1), DARK = new vec4(0.07, 0.08, 0.13, 1);

/** Dementia. A dark rug lies in the hallway, and the wearer is shown what it can look like: a hole. */
export class HallPlace implements Place {
  readonly name = "Hallway";
  private stage!: Stage;
  private root!: SceneObject;
  private hall!: SceneObject;
  private hole!: SceneObject;
  private rug!: SceneObject;
  private waiting = false;

  enter(stage: Stage): void {
    this.stage = stage;
    this.waiting = false;
    this.root = child(stage.root, "Hall");
    this.hall = child(this.root, "Way");
    this.setHall();
    this.setHole();
    this.setRug();
    stage.words.place(new vec3(0, -4, -68));
    stage.clock.after(1, () => {
      stage.words.say("Elena", "Lunch is ready, Dad.\nCome on through.", "LunchReady", ELENA);
      stage.clock.after(2.4, () => stage.words.offer("Walk to the door", new vec3(0, -30, -56), 18, () => this.walk()));
    });
  }

  update(): void {}

  exit(): SceneObject {
    return this.root;
  }

  /** The hallway comes to the wearer, slowly, while they stay in their seat. */
  private move(from: number, to: number, seconds: number, end: () => void): void {
    const t = this.hall.getTransform(), { clock, sound } = this.stage;
    for (let s = 0; s < seconds - 0.3; s += 0.8) clock.after(s, () => sound.effect("Step"));
    clock.over(seconds, (k) => t.setLocalPosition(new vec3(0, 0, from + (to - from) * k)), end);
  }

  private walk(): void {
    const { words, clock } = this.stage;
    words.hush();
    this.move(0, 75, 2.4, () => {
      print("HALL stopped at the edge");
      clock.after(1.5, () => {
        words.say("Elena", "Dad? Why have you stopped?", "WhyStop", ELENA);
        clock.after(3, () => {
          words.ask("", "There is a hole in the floor.\nPoint at it and pinch.", "TouchDark");
          this.waiting = true;
          const touch = child(this.hall, "Dark", new vec3(0, FLOOR, (NEAR + END) / 2));
          boxCollider(touch, new vec3(HALF * 2 + 10, 8, NEAR - END + 10));
          (touch.createComponent(Interactable.getTypeName()) as Interactable).onTriggerStart.add(() => this.reveal());
        });
      });
    });
  }

  private reveal(): void {
    if (!this.waiting) return;
    this.waiting = false;
    const { words, clock, sound } = this.stage;
    print("HALL rug");
    this.hole.enabled = false;
    this.rug.enabled = true;
    words.say("", "It was only a rug.", "OnlyRug");
    clock.after(3, () => {
      sound.effect("Rug");
      const cloth = this.rug.getChild(0).getTransform(), roll = this.rug.getChild(1);
      roll.enabled = true;
      clock.over(1.2, (k) => {
        const left = Math.max(0.001, 1 - k), edge = HALF - HALF * 2 * k;
        cloth.setLocalScale(new vec3(left, 1, 1));
        cloth.setLocalPosition(new vec3(-HALF * k, 0.4, 0));
        roll.getTransform().setLocalPosition(new vec3(edge, 3 + k * 2, 0));
        roll.getTransform().setLocalScale(new vec3(0.5 + k * 0.5, 0.5 + k * 0.5, 1));
      }, () => words.offer("Walk to the door", new vec3(0, -30, -56), 18, () => this.through()));
    });
  }

  private through(): void {
    this.stage.words.hush();
    this.move(75, 270, 4, () => {
      print("HALL through");
      explain(
        this.stage,
        { who: "Dementia", line: "A dark rug can look like a hole.", voice: "DementiaWhat", seconds: 4.3 },
        { who: "What helps", line: "Take up dark rugs.\nKeep the floor one plain colour.", voice: "DementiaHelp", seconds: 3.3 },
        new vec3(0, -30, -56),
      );
    });
  }

  private setHall(): void {
    const m = this.stage.material;
    const floor = (name: string, x: number, wide: number, z0: number, z1: number) =>
      box(this.hall, name, new vec3(wide, 2, z0 - z1), m, WOOD, new vec3(x, FLOOR - 1, (z0 + z1) / 2));
    floor("Floor", 0, 110, -20, NEAR);
    floor("Floor", 0, 110, END, -520);
    const side = 55 - HALF;
    floor("Floor", -HALF - side / 2, side, NEAR, END);
    floor("Floor", HALF + side / 2, side, NEAR, END);
    for (const x of [-1, 1]) {
      box(this.hall, "Wall", new vec3(3, 200, 500), m, new vec4(0.34, 0.38, 0.44, 1), new vec3(x * 56.5, FLOOR + 100, -270));
      box(this.hall, "Skirting", new vec3(2, 9, 500), m, DOOR, new vec3(x * 54, FLOOR + 4.5, -270));
      box(this.hall, "Frame", new vec3(7, 190, 6), m, DOOR, new vec3(x * 38, FLOOR + 95, -515));
    }
    box(this.hall, "Lintel", new vec3(83, 7, 6), m, DOOR, new vec3(0, FLOOR + 193, -515));
    // The lit room behind the door, with the table laid.
    box(this.hall, "Room", new vec3(70, 188, 1), m, new vec4(0.6, 0.47, 0.28, 1), new vec3(0, FLOOR + 94, -522));
    lathe(this.hall, "Table", [[0, 74], [26, 74], [26, 71], [3, 71], [3, 0], [0, 0]], m, new vec4(0.6, 0.42, 0.28, 1), new vec3(0, FLOOR, -500));
    lathe(this.hall, "Dish", [[0, 0.5], [7, 0.5], [11, 2.5], [7, 0], [0, 0]], m, new vec4(1, 1, 1, 1), new vec3(0, FLOOR + 74, -492));
  }

  /** Four walls going down into the dark, in bands that fade: black is nothing on glasses that only add light. */
  private setHole(): void {
    const m = this.stage.material;
    this.hole = child(this.hall, "Hole");
    const bands = 7, deep = 22, z = (NEAR + END) / 2, long = NEAR - END;
    for (let i = 0; i < bands; i++) {
      const k = Math.pow(1 - i / bands, 2) * 0.7;
      const color = new vec4(WOOD.x * k, WOOD.y * k, WOOD.z * k, 1), y = FLOOR - 2 - deep * (i + 0.5);
      box(this.hole, "Far", new vec3(HALF * 2, deep, 1), m, color, new vec3(0, y, END - 0.5));
      for (const x of [-1, 1]) box(this.hole, "Side", new vec3(1, deep, long), m, color, new vec3(x * (HALF + 0.5), y, z));
    }
  }

  private setRug(): void {
    const m = this.stage.material, long = NEAR - END;
    this.rug = child(this.hall, "Rug", new vec3(0, FLOOR, (NEAR + END) / 2));
    const cloth = child(this.rug, "Cloth", new vec3(0, 0.4, 0));
    box(cloth, "Border", new vec3(HALF * 2, 0.8, long), m, new vec4(0.55, 0.3, 0.3, 1));
    box(cloth, "Dark", new vec3(HALF * 2 - 9, 1, long - 9), m, DARK, new vec3(0, 0.1, 0));
    for (let i = -2; i <= 2; i++) box(cloth, "Mark", new vec3(9, 1.2, 9), m, new vec4(0.4, 0.24, 0.3, 1), new vec3(0, 0.15, i * 17)).getTransform().setLocalRotation(quat.angleAxis(Math.PI / 4, vec3.up()));
    const roll = box(this.rug, "Roll", new vec3(9, 9, long), m, new vec4(0.5, 0.28, 0.3, 1), new vec3(HALF, 3, 0));
    roll.enabled = false;
    box(this.rug, "Plain", new vec3(HALF * 2 + 0.4, 2, long + 0.4), m, WOOD, new vec3(0, -1, 0));
    this.rug.enabled = false;
  }
}
