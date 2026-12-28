import { Interactable } from "InteractionKit.lspkg/Components/Interaction/Interactable/Interactable";
import { InteractorEvent } from "InteractionKit.lspkg/Core/Interactor/InteractorEvent";
import { explain, Place, Stage } from "./Place";
import { boxCollider, child, lathe, paint, person, ring } from "./Shapes";

type Cup = { object: SceneObject; body: SceneObject; tea: SceneObject; steady: boolean; level: number; at: vec3 };
type Drop = { object: SceneObject; speed: vec3; left: number };

const TABLE = -28;
const START = new vec3(9, TABLE, -56), GUEST = new vec3(-8, TABLE, -72);
const WALTER = new vec3(0, 0, -165);
const WHITE = new vec4(0.95, 0.93, 0.88, 1), TEA = new vec4(0.75, 0.36, 0.1, 1), GOLD = new vec4(0.9, 0.68, 0.3, 1);

/** Parkinson's. The wearer carries a guest's tea, and the hand that carries it will not be still. */
export class TeaPlace implements Place {
  readonly name = "Sitting room";
  private stage!: Stage;
  private root!: SceneObject;
  private cup: Cup | null = null;
  private drops: Drop[] = [];
  private puddle!: SceneObject;
  private spilt = 0;
  private time = 0;
  private lastDrop = 0;
  private held: { hand: vec3; cup: vec3; near: boolean } | null = null;
  private target = START;
  private saucer!: SceneObject;

  enter(stage: Stage): void {
    this.stage = stage;
    this.drops = [];
    this.spilt = 0;
    this.held = null;
    this.root = child(stage.root, "Tea");
    const m = stage.material;
    lathe(this.root, "Table", [[0, 0], [23, 0], [24, -0.6], [24, -1.6], [0, -1.6]], m, new vec4(0.6, 0.42, 0.28, 1), new vec3(0, TABLE, -64));
    this.saucer = lathe(this.root, "Saucer", [[0, 0.3], [3.4, 0.3], [6, 1.1], [6.2, 1], [3.4, 0], [0, 0]], m, GOLD, GUEST);
    const pot = child(this.root, "Pot", new vec3(13, TABLE, -73));
    (requireAsset("../GeneratedMeshes/Teapot.glb") as ObjectPrefab).instantiate(pot).getTransform().setLocalPosition(vec3.zero());
    pot.getTransform().setLocalScale(vec3.one().uniformScale(0.72));
    this.puddle = lathe(this.root, "Puddle", [[0, 0.12], [1, 0.1], [1.05, 0], [0, 0]], m, TEA, new vec3(0, TABLE + 0.05, -64));
    this.puddle.enabled = false;
    person(this.root, "Walter", requireAsset("../Pictures/walter.png") as Texture, 88, new vec3(0, -80, -165));
    this.cup = this.makeCup(false);
    stage.words.place(new vec3(0, -33, -54));
    stage.clock.after(1, () => stage.words.say("Walter", "I'd love a cup of tea,\nif you're pouring.", "TeaPlease", WALTER));
    stage.clock.after(4.6, () => this.askForCup());
  }

  update(dt: number): void {
    this.time += dt;
    this.moveDrops(dt);
    const cup = this.cup;
    // The saucer calls for the cup, and stops when it has it.
    const call = cup ? 0.5 + 0.5 * Math.sin(this.time * 4) : 0;
    paint(this.saucer, new vec4(GOLD.x + call * 0.1, GOLD.y + call * 0.25, GOLD.z + call * 0.4, 1));
    if (!cup) return;
    const goal = this.target.add(new vec3(0, this.held ? 5 : 0, 0));
    const step = goal.sub(cup.at).uniformScale(Math.min(1, dt * 9));
    cup.at = cup.at.add(step);
    cup.object.getTransform().setLocalPosition(cup.at);
    // Five beats a second, never quite even.
    const strength = !this.held ? 0 : cup.steady ? 0.12 : 1;
    const w = this.time * 2 * Math.PI, a = Math.sin(w * 5), b = Math.sin(w * 4.3 + 1);
    const t = cup.body.getTransform();
    t.setLocalPosition(new vec3((a + b * 0.5) * 0.95 * strength, Math.abs(b) * 0.4 * strength, b * 0.6 * strength));
    t.setLocalRotation(quat.fromEulerAngles(b * 0.12 * strength, 0, a * 0.24 * strength));
    if (this.held && !cup.steady && cup.level > 0.12) {
      this.pour(cup, dt * 0.13 + step.length * 0.022);
      if (this.time - this.lastDrop > 0.16) this.drop(cup);
    }
  }

  exit(): SceneObject {
    this.cup = null;
    return this.root;
  }

  private askForCup(): void {
    if (this.cup && !this.held) this.stage.words.ask("", "Take him the cup.\nPut it on the gold saucer.", "TakeCup");
  }

  private pour(cup: Cup, amount: number): void {
    cup.level = Math.max(0.1, cup.level - amount);
    this.showLevel(cup);
    this.spilt = Math.min(1, this.spilt + amount);
    this.puddle.enabled = true;
    const p = this.puddle.getTransform(), size = 2 + this.spilt * 5;
    p.setLocalScale(new vec3(size * 1.25, 1, size));
    p.setLocalPosition(new vec3(cup.at.x * 0.4, TABLE + 0.05, (cup.at.z - 64) / 2));
  }

  private showLevel(cup: Cup): void {
    const wide = 2.2 + cup.level * 1.1;
    cup.tea.getTransform().setLocalScale(new vec3(wide, 1, wide));
    cup.tea.getTransform().setLocalPosition(new vec3(0, 0.7 + cup.level * 4.6, 0));
  }

  private drop(cup: Cup): void {
    if (Math.floor(this.time * 2) !== Math.floor(this.lastDrop * 2)) this.stage.sound.effect("Spill");
    this.lastDrop = this.time;
    const side = this.drops.length % 2 ? 1 : -1;
    const object = lathe(this.root, "Drop", [[0, 0.9], [0.35, 0.3], [0.25, 0], [0, -0.1]], this.stage.material, TEA, cup.at.add(new vec3(side * 3.6, 5.5, 0)), 10);
    this.drops.push({ object: object, speed: new vec3(side * 7, 12, side * 3), left: 0.8 });
  }

  private moveDrops(dt: number): void {
    for (const d of this.drops) {
      if (d.left <= 0) continue;
      d.left -= dt;
      d.speed = d.speed.add(new vec3(0, -160 * dt, 0));
      const t = d.object.getTransform(), at = t.getLocalPosition().add(d.speed.uniformScale(dt));
      t.setLocalPosition(at);
      if (at.y < TABLE + 0.2) d.left = 0;
      if (d.left <= 0) d.object.enabled = false;
    }
  }

  private makeCup(steady: boolean): Cup {
    const m = this.stage.material;
    const object = child(this.root, steady ? "SteadyCup" : "Cup", START);
    boxCollider(child(object, steady ? "SteadyGrip" : "Grip", new vec3(0, 3, 0)), new vec3(9, 7, 8));
    const body = child(object, "Body");
    const color = steady ? new vec4(0.45, 0.68, 0.95, 1) : WHITE;
    lathe(body, "Side", [[0, 0.5], [2.1, 0.5], [3.5, 6], [3.8, 6], [2.5, 0], [0, 0]], m, color);
    ring(body, "Handle", 1.7, 0.36, m, color, new vec3(4.5, 3.3, 0));
    if (steady) ring(body, "Handle", 1.7, 0.36, m, color, new vec3(-4.5, 3.3, 0));
    const tea = lathe(body, "Tea", [[0, 0], [1, 0], [0.98, -0.1], [0, -0.1]], m, TEA);
    const cup: Cup = { object: object, body: body, tea: tea, steady: steady, level: steady ? 0.7 : 1, at: START };
    this.showLevel(cup);
    this.target = START;
    const touch = object.getChild(0).createComponent(Interactable.getTypeName()) as Interactable;
    touch.onTriggerStart.add((e: InteractorEvent) => this.take(cup, e));
    touch.onTriggerUpdate.add((e: InteractorEvent) => this.carry(cup, e));
    touch.onTriggerEnd.add(() => this.putDown(cup));
    touch.onTriggerCanceled.add(() => this.putDown(cup));
    return cup;
  }

  /** Where the hand is over the table: its own place when it is at the cup, and where it points from farther away. */
  private handOf(e: InteractorEvent, near: boolean): vec3 | null {
    const root = this.root.getTransform().getInvertedWorldTransform();
    if (!e.interactor.startPoint) return null;
    const from = root.multiplyPoint(e.interactor.startPoint);
    if (near) return from;
    if (!e.interactor.direction) return null;
    const along = root.multiplyDirection(e.interactor.direction);
    if (along.y > -0.05) return null;
    return from.add(along.uniformScale((TABLE + 3 - from.y) / along.y));
  }

  private take(cup: Cup, e: InteractorEvent): void {
    if (this.cup !== cup) return;
    const own = this.handOf(e, true);
    const near = !!own && own.distance(cup.at) < 18;
    const hand = this.handOf(e, near);
    if (!hand) return;
    this.held = { hand: hand, cup: cup.at, near: near };
    this.stage.words.hush();
    print("TEA taken " + (cup.steady ? "two handles" : "one handle") + " near " + near);
  }

  private carry(cup: Cup, e: InteractorEvent): void {
    if (!this.held || this.cup !== cup) return;
    const hand = this.handOf(e, this.held.near);
    if (!hand) return;
    const at = this.held.cup.add(hand.sub(this.held.hand));
    // It stays over the table.
    const x = at.x, z = at.z + 64, r = Math.max(1, Math.hypot(x, z) / 19);
    this.target = new vec3(x / r, TABLE, z / r - 64);
  }

  private putDown(cup: Cup): void {
    if (!this.held || this.cup !== cup) return;
    this.held = null;
    const served = Math.hypot(cup.at.x - GUEST.x, cup.at.z - GUEST.z) < 7.5;
    this.target = served ? GUEST.add(new vec3(0, 0.4, 0)) : new vec3(cup.at.x, TABLE, cup.at.z);
    this.stage.sound.effect("Cup");
    print("TEA put down " + (served ? "for the guest" : "on the way") + " level " + cup.level.toFixed(2));
    if (served) this.stage.clock.after(1, () => (cup.steady ? this.lovely() : this.spiltIt(cup)));
    else this.stage.clock.after(1.5, () => this.askForCup());
  }

  private spiltIt(cup: Cup): void {
    const { words, clock } = this.stage;
    this.cup = null;
    words.say("Walter", "Don't worry about it.\nIt's only tea.", "OnlyTea", WALTER);
    clock.after(4, () => {
      cup.object.enabled = false;
      this.puddle.enabled = false;
      this.cup = this.makeCup(true);
      words.ask("", "Try the cup with two handles.", "TwoHandles");
    });
  }

  private lovely(): void {
    this.cup = null;
    this.stage.words.say("Walter", "Lovely. Thank you.", "Lovely", WALTER);
    this.stage.clock.after(3, () =>
      explain(
        this.stage,
        { who: "Parkinson's", line: "Your hand shakes, and you cannot stop it.", voice: "ParkinsonWhat", seconds: 5.2 },
        { who: "What helps", line: "A cup with two handles, not too full. And no hurry.", voice: "ParkinsonHelp", seconds: 3.2 },
        new vec3(0, -40, -50),
      ),
    );
  }
}
