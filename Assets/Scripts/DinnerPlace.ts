import { Interactable } from "InteractionKit.lspkg/Components/Interaction/Interactable/Interactable";
import { InteractorEvent } from "InteractionKit.lspkg/Core/Interactor/InteractorEvent";
import { Place, Stage } from "./Place";
import { box, boxCollider, child, lathe } from "./Shapes";

type Thing = { object: SceneObject; food: boolean; eaten: boolean; there: boolean; shown: number };

/** She stands behind the wearer's right shoulder, and is only heard. */
const ELENA = new vec3(60, 0, 40);
const WARM = new vec4(0.93, 0.9, 0.84, 1);
const STEEL = new vec4(0.75, 0.78, 0.82, 1);

/**
 * Stroke, one-sided neglect. The left half of the dinner is missing and nothing says so.
 * Left is measured from the middle of the plate along the wearer's own view, so it follows them.
 */
export class DinnerPlace implements Place {
  readonly name = "Dinner table";
  private stage!: Stage;
  private root!: SceneObject;
  private plate!: SceneObject;
  private things: Thing[] = [];
  private bites: SceneObject[] = [];
  private grip: number | null = null;
  private near = false;
  private beat: "eating" | "told" | "turning" | "found" = "eating";
  private quiet = 0;
  private missing = -1;

  enter(stage: Stage): void {
    this.stage = stage;
    this.things = [];
    this.bites = [];
    this.grip = null;
    this.beat = "eating";
    this.quiet = 0;
    this.missing = -1;
    this.root = child(stage.root, "Dinner", new vec3(0, -32, -55));
    this.setTable();
    this.setPlate();
    stage.words.place(new vec3(0, -17, -68));
    stage.clock.after(1, () => stage.words.say("Elena", "Dinner's ready, Dad.\nTell me when you've finished.", "DinnerReady", ELENA));
    stage.clock.after(5, () => {
      if (this.beat === "eating" && this.things.every((t) => !t.eaten)) stage.words.ask("", "Pinch the food to eat it.", "PinchFood");
    });
  }

  update(dt: number): void {
    this.hideLeft(dt);
    const seen = this.things.filter((t) => t.food && !t.eaten && t.there).length;
    const left = this.things.filter((t) => t.food && !t.eaten).length;
    if (this.beat === "eating") {
      this.quiet = seen === 0 ? this.quiet + dt : 0;
      if (this.quiet > 1) {
        this.quiet = -1e9;
        this.stage.words.hush();
        this.stage.words.offer("I've finished", new vec3(0, -37, -40), 14, () => (left > 0 ? this.told() : this.explain()));
      }
    } else if (this.beat === "turning" && seen >= Math.min(3, left)) {
      this.found();
    }
  }

  exit(): SceneObject {
    return this.root;
  }

  private told(): void {
    const { words, clock } = this.stage;
    this.beat = "told";
    for (const bite of this.bites) bite.enabled = false;
    words.say("Elena", "But Dad, you've left\nhalf of it.", "LeftHalf", ELENA);
    clock.after(4, () => {
      this.beat = "turning";
      this.addGrip();
      words.ask("", "Your plate still looks empty.\nTake the rim and turn it.", "StillEmpty");
    });
  }

  private found(): void {
    this.beat = "found";
    this.stage.words.say("", "It was there the whole time.", "WholeTime");
    this.stage.clock.after(4, () => this.explain());
  }

  private explain(): void {
    const { words, clock, leave } = this.stage;
    this.beat = "found";
    words.say("After a stroke, it may be like this", "The brain stops noticing one side.", "StrokeWhat");
    clock.after(6, () => {
      words.say("What helps", "Turn the plate. Put something bright at its left edge.", "StrokeHelp");
      clock.after(3, () => words.offer("Back to the house", new vec3(0, -37, -40), 18, leave));
    });
  }

  private setTable(): void {
    const m = this.stage.material;
    box(this.root, "Placemat", new vec3(46, 0.3, 33), m, new vec4(0.2, 0.34, 0.42, 1), new vec3(0, -1, 0));
    const knife = box(this.root, "Knife", new vec3(1.3, 0.3, 19), m, STEEL, new vec3(17.5, -0.6, 0));
    const fork = box(this.root, "Fork", new vec3(1.6, 0.3, 19), m, STEEL, new vec3(-17.5, -0.6, 0));
    const glass = lathe(this.root, "Glass", [[0, 0.4], [2.6, 0.4], [3.2, 8.5], [3.5, 8.5], [2.9, 0], [0, 0]].reverse(), m, new vec4(0.55, 0.75, 0.9, 1), new vec3(-17, -0.8, -13));
    for (const object of [knife, fork, glass]) this.things.push({ object: object, food: false, eaten: false, there: true, shown: 1 });
  }

  private setPlate(): void {
    this.plate = child(this.root, "Plate");
    lathe(this.plate, "Dish", [[0, 0], [9, 0], [13, 1.6], [13.4, 1.8], [13.2, 1.2], [9, -0.5], [0, -0.5]], this.stage.material, WARM);
    const corn = requireAsset("../GeneratedMeshes/Corn.glb") as ObjectPrefab;
    const carrot = requireAsset("../GeneratedMeshes/Carrot.glb") as ObjectPrefab;
    const tomato = requireAsset("../GeneratedMeshes/Tomato.glb") as ObjectPrefab;
    const broccoli = requireAsset("../GeneratedMeshes/Broccoli.glb") as ObjectPrefab;
    const chicken = requireAsset("../GeneratedMeshes/Chicken.glb") as ObjectPrefab;
    // Degrees from the wearer's right, going away from them. The best of the meal is on the left.
    const meal: [ObjectPrefab, string, number, number, number][] = [
      [corn, "Corn", 18, 7.2, 5], [broccoli, "Broccoli", 66, 7.8, 4.6], [carrot, "Carrot", -30, 8.2, 4.2], [tomato, "Tomato", -68, 7.6, 3.6],
      [chicken, "Chicken", 186, 5, 8], [corn, "Corn", 118, 8, 5], [tomato, "Tomato", 150, 9.4, 3.6], [broccoli, "Broccoli", 238, 7.8, 4.6],
    ];
    meal.forEach(([prefab, name, degrees, r, size], i) => {
      const a = (degrees * Math.PI) / 180;
      const object = child(this.plate, name + i, new vec3(Math.cos(a) * r, 0.1, -Math.sin(a) * r));
      object.getTransform().setLocalRotation(quat.angleAxis(i * 2.1, vec3.up()));
      const model = prefab.instantiate(object);
      model.getTransform().setLocalPosition(vec3.zero());
      const touch = child(object, "Bite" + i, new vec3(0, size * 0.4, 0));
      boxCollider(touch, new vec3(size, size, size).uniformScale(0.85));
      this.bites.push(touch);
      const thing: Thing = { object: object, food: true, eaten: false, there: true, shown: 1 };
      const bite = touch.createComponent(Interactable.getTypeName()) as Interactable;
      bite.onTriggerStart.add(() => this.eat(thing));
      this.things.push(thing);
    });
  }

  private addGrip(): void {
    // Eating and turning never compete for the hand: the rim can be held only once the eating is over.
    const grip = child(this.root, "Rim");
    boxCollider(grip, new vec3(28, 3, 28));
    const rim = grip.createComponent(Interactable.getTypeName()) as Interactable;
    rim.onTriggerStart.add((e: InteractorEvent) => {
      const from = e.interactor.startPoint;
      const c = this.plate.getTransform().getWorldPosition();
      // A hand already at the plate turns it by where the hand is; from farther away, by where it points.
      this.near = !!from && Math.hypot(from.x - c.x, from.z - c.z) < 20 && Math.abs(from.y - c.y) < 12;
      this.grip = this.angleOf(e);
      print("DINNER grip near " + this.near + " angle " + this.grip + " from " + from + " along " + e.interactor.direction);
    });
    rim.onTriggerUpdate.add((e: InteractorEvent) => {
      this.stage.words.busy();
      this.turn(e);
    });
    rim.onTriggerEnd.add(() => {
      this.grip = null;
      print("DINNER let go at " + this.plate.getTransform().getWorldRotation().toEulerAngles().y.toFixed(2));
    });
    rim.onTriggerCanceled.add(() => (this.grip = null));
  }

  private eat(thing: Thing): void {
    if (thing.eaten || !thing.there || this.beat !== "eating") return;
    thing.eaten = true;
    this.stage.words.busy();
    this.stage.sound.effect("Bite");
    print("DINNER ate " + thing.object.name);
  }

  private hideLeft(dt: number): void {
    const head = this.stage.camera.getTransform();
    const eye = head.getWorldPosition();
    const right = new vec3(head.right.x, 0, head.right.z).normalize();
    const middle = this.plate.getTransform().getWorldPosition().sub(eye).dot(right);
    // Turning the head moves the gap a little across the plate, and never closes it.
    const edge = Math.max(-5, Math.min(5, -middle * 0.4));
    let missing = 0;
    for (const t of this.things) {
      const side = t.object.getTransform().getWorldPosition().sub(eye).dot(right) - middle - edge;
      if (Math.abs(side) > 0.6) t.there = side > 0;
      if (t.food && !t.eaten && !t.there) missing++;
      const target = t.there && !t.eaten ? 1 : 0;
      t.shown += (target - t.shown) * Math.min(1, dt * 7);
      if (Math.abs(target - t.shown) < 0.02) t.shown = target;
      if (t.object.enabled !== t.shown > 0) t.object.enabled = t.shown > 0;
      if (t.shown > 0) t.object.getTransform().setLocalScale(vec3.one().uniformScale(t.shown));
    }
    if (missing !== this.missing) {
      this.missing = missing;
      print("DINNER missing " + missing);
    }
  }

  private angleOf(e: InteractorEvent): number | null {
    const from = e.interactor.startPoint, along = e.interactor.direction;
    if (!from) return null;
    const c = this.plate.getTransform().getWorldPosition();
    let p = from.sub(c);
    if (!this.near) {
      if (!along || Math.abs(along.y) < 0.001) return null;
      const t = (c.y - from.y) / along.y;
      if (t <= 0) return null;
      p = p.add(along.uniformScale(t));
    }
    // Near the middle a small move is a huge angle, so the grip counts only away from it.
    return Math.hypot(p.x, p.z) < 3 ? null : Math.atan2(p.x, p.z);
  }

  private turn(e: InteractorEvent): void {
    const now = this.angleOf(e);
    if (now !== null && this.grip !== null) {
      const t = this.plate.getTransform();
      t.setWorldRotation(quat.angleAxis(now - this.grip, vec3.up()).multiply(t.getWorldRotation()));
    }
    this.grip = now;
  }
}
