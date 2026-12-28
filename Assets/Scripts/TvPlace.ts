import { Interactable } from "InteractionKit.lspkg/Components/Interaction/Interactable/Interactable";
import { explain, Place, Stage } from "./Place";
import { box, boxCollider, child, paint, person, picture } from "./Shapes";

const LILY = new vec3(-37, -112, -128), TV = new vec3(36, -8, -138);
const MOUTH = LILY.add(new vec3(0, 105, 0));
const LOUD = 0.85, LOW = 0.05;
const ON = new vec4(0.4, 0.85, 0.45, 1), OFF = new vec4(0.25, 0.28, 0.33, 1), RED = new vec4(0.95, 0.32, 0.25, 1);

/** Hearing loss. Samuel's granddaughter tells him about her day, and the TV takes her words. */
export class TvPlace implements Place {
  readonly name = "In front of the TV";
  private stage!: Stage;
  private root!: SceneObject;
  private lily!: SceneObject;
  private screen!: SceneObject;
  private bars: SceneObject[] = [];
  private button!: SceneObject;
  private beat: "lost" | "asked" | "heard" = "lost";
  private low = false;
  private facing = 0;
  private time = 0;
  private talking = 0;

  enter(stage: Stage): void {
    this.stage = stage;
    this.beat = "lost";
    this.low = false;
    this.facing = 0;
    this.bars = [];
    this.root = child(stage.root, "Tv");
    this.setTv();
    this.setRemote();
    this.lily = person(this.root, "Lily", requireAsset("../Pictures/lily.png") as Texture, 125, LILY);
    stage.words.place(new vec3(-17, -26, -62));
    stage.sound.background("TvMatch", LOUD);
    stage.clock.after(2, () => this.lost());
  }

  update(dt: number): void {
    this.time += dt;
    this.talking = Math.max(0, this.talking - dt);
    const bounce = this.talking > 0 ? Math.abs(Math.sin(this.time * 7)) * 1.6 : 0;
    this.lily.getTransform().setLocalPosition(LILY.add(new vec3(0, bounce, 0)));
    const glow = (this.low ? 0.45 : 0.9) + Math.sin(this.time * 9) * (this.low ? 0.02 : 0.08);
    paint(this.screen, new vec4(glow, glow, glow, 1));
    if (this.beat !== "asked" || !this.low) return;
    this.facing = this.angleToLily() < 9 ? this.facing + dt : 0;
    if (this.facing > 0.6) this.heard();
  }

  exit(): SceneObject {
    this.stage.sound.backgroundVolume(0);
    return this.root;
  }

  private lost(): void {
    const { words, clock } = this.stage;
    this.talking = 4;
    words.say("Lily", "Grandpa! · · · · my · · · ·\n· · whole · · · · · · · !", "LilyStoryLost", MOUTH);
    clock.after(5.5, () => {
      this.talking = 1.5;
      words.say("Lily", "· · · pa? · · · · me?", "LilyAskLost", MOUTH);
      clock.after(3, () => {
        this.beat = "asked";
        words.ask("", "Her words are lost.\nTurn the TV down, then turn to her.", "TurnDown");
      });
    });
  }

  private heard(): void {
    const { words, clock } = this.stage;
    this.beat = "heard";
    this.talking = 4;
    print("TV heard");
    words.say("Lily", "Grandpa! Today I read my story to the\nwhole class, and everybody clapped!", "LilyStory", MOUTH);
    clock.after(6, () =>
      explain(
        this.stage,
        { who: "Hearing loss", line: "You hear the voice, and not the words.", voice: "HearingWhat", seconds: 4.2 },
        { who: "What helps", line: "Turn the TV down. Face them, then speak.", voice: "HearingHelp", seconds: 2.8 },
        new vec3(-16, -33, -56),
      ),
    );
  }

  private press(): void {
    this.low = !this.low;
    this.stage.words.busy();
    this.stage.sound.effect("Click");
    this.stage.sound.backgroundVolume(this.low ? LOW : LOUD);
    this.bars.forEach((bar, i) => paint(bar, i < (this.low ? 1 : 6) ? ON : OFF));
    paint(this.button, this.low ? ON : RED);
    print("TV " + (this.low ? "low" : "loud") + " facing Lily " + this.angleToLily().toFixed(0));
  }

  private angleToLily(): number {
    const head = this.stage.camera.getTransform();
    const to = this.lily.getTransform().getWorldPosition().sub(head.getWorldPosition()), ahead = head.back;
    const a = Math.atan2(to.x, -to.z) - Math.atan2(ahead.x, -ahead.z);
    return Math.abs((Math.atan2(Math.sin(a), Math.cos(a)) * 180) / Math.PI);
  }

  private setTv(): void {
    const m = this.stage.material;
    const tv = child(this.root, "TvSet", TV);
    tv.getTransform().setLocalRotation(quat.angleAxis(-0.25, vec3.up()));
    box(tv, "Case", new vec3(62, 37, 2.5), m, new vec4(0.3, 0.33, 0.38, 1), new vec3(0, 0, -1.6));
    this.screen = picture(tv, "Screen", 59, 33.2, requireAsset("../Pictures/tv.jpg") as Texture);
    for (let i = 0; i < 6; i++) this.bars.push(box(tv, "Bar", new vec3(2, 1.5 + i * 0.7, 0.3), m, ON, new vec3(8 + i * 3, -13.5 + i * 0.35, 0.8)));
    box(tv, "Stand", new vec3(70, 26, 16), m, new vec4(0.6, 0.42, 0.28, 1), new vec3(0, -32, -4));
  }

  private setRemote(): void {
    const m = this.stage.material;
    const remote = child(this.root, "Remote", new vec3(5, -21, -52));
    remote.getTransform().setLocalRotation(quat.angleAxis(0.7, vec3.right()));
    box(remote, "Body", new vec3(7, 1.4, 17), m, new vec4(0.36, 0.4, 0.48, 1));
    this.button = box(remote, "Volume", new vec3(4.6, 1, 4.6), m, RED, new vec3(0, 1.1, -3));
    box(remote, "Less", new vec3(2.6, 0.3, 0.7), m, new vec4(1, 1, 1, 1), new vec3(0, 1.7, -3));
    for (let i = 0; i < 6; i++) box(remote, "Key", new vec3(1.2, 0.5, 1.1), m, new vec4(0.7, 0.74, 0.8, 1), new vec3(((i % 3) - 1) * 1.9, 0.9, 2.2 + Math.floor(i / 3) * 2.2));
    boxCollider(this.button, new vec3(7, 3, 7));
    const touch = this.button.createComponent(Interactable.getTypeName()) as Interactable;
    touch.onTriggerStart.add(() => this.press());
  }
}
