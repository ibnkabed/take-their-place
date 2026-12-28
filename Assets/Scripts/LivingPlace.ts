import { explain, Place, Stage } from "./Place";
import { child, lathe, person } from "./Shapes";

/** Something at the side: it is not there until the wearer turns toward it. */
type Side = { object: SceneObject; look: SceneObject; seen: number; held: number };

const FLOOR = -112;
const BALL = new vec3(-46, FLOOR, -220), NOAH = new vec3(42, FLOOR, -205), CHAIR = new vec3(0, FLOOR, -270);
/** He is heard from where he stands, long before he is seen. */
const MOUTH = NOAH.add(new vec3(0, 95, 0));
/** Degrees from the way the head points: all there up to the first, nothing at the second. */
const CLEAR = 5, GONE = 9;

/**
 * Glaucoma. The sides go, and nothing says so: no black edge, only the room as it would be with nobody in it.
 * What is lost stands inside the view of the glasses, so their own narrow edge is not taken for it.
 */
export class LivingPlace implements Place {
  readonly name = "Living room";
  private stage!: Stage;
  private root!: SceneObject;
  private ball!: Side;
  private noah!: Side;
  private chair!: SceneObject;
  private beat: "asked" | "searching" | "ball" | "called" | "met" | "ahead" | "both" = "asked";
  private back = 0;
  private ahead = 0;

  enter(stage: Stage): void {
    this.stage = stage;
    this.beat = "asked";
    this.back = 0;
    this.ahead = 0;
    this.root = child(stage.root, "Living");
    lathe(this.root, "Carpet", [[0, 0.6], [96, 0.6], [98, 0], [0, 0]], stage.material, new vec4(0.3, 0.42, 0.5, 1), new vec3(0, FLOOR - 1, -225));
    this.chair = person(this.root, "Armchair", requireAsset("../Pictures/armchair.png") as Texture, 88, CHAIR);
    this.ball = this.side("Ball", requireAsset("../Pictures/ball.png") as Texture, 26, BALL);
    this.noah = this.side("Noah", requireAsset("../Pictures/noah.png") as Texture, 108, NOAH);
    stage.words.place(new vec3(0, -3, -68));
    stage.clock.after(1, () => this.ask());
  }

  update(dt: number): void {
    for (const side of [this.ball, this.noah]) {
      const off = this.angleTo(side.object);
      const there = Math.max(this.back, Math.min(1, Math.max(0, (GONE - off) / (GONE - CLEAR))));
      side.seen += (there - side.seen) * Math.min(1, dt * 8);
      this.show(side);
      side.held = off < CLEAR + 1 ? side.held + dt : 0;
    }
    if (this.beat === "searching" && this.ball.held > 0.7) this.foundBall();
    this.ahead = this.angleTo(this.chair) < CLEAR + 3 ? this.ahead + dt : 0;
    if (this.beat === "ahead" && this.ahead > 0.6) this.showBoth();
    if (this.beat === "called" && this.noah.held > 0.7) this.foundNoah();
  }

  exit(): SceneObject {
    return this.root;
  }

  private ask(): void {
    const { words, clock } = this.stage;
    words.say("Noah", "Grandma, can you see my ball?", "SeeMyBall", MOUTH);
    clock.after(4.5, () => {
      words.say("Noah", "It's right there, on the carpet!", "RightThere", MOUTH);
      clock.after(3.2, () => {
        words.ask("", "Nothing looks missing.\nTurn slowly to the left.", "NothingMissing");
        this.beat = "searching";
      });
    });
  }

  private foundBall(): void {
    const { words, clock } = this.stage;
    this.beat = "ball";
    print("LIVING ball");
    this.stage.words.place(this.toward(BALL));
    words.say("", "There it is.", "ThereItIs");
    clock.after(2.2, () => {
      words.say("Noah", "And I'm over here, Grandma!", "OverHere", MOUTH);
      clock.after(2.4, () => {
        words.ask("", "Now turn slowly to the right.", "OtherSide");
        this.beat = "called";
      });
    });
  }

  private foundNoah(): void {
    const { words, clock } = this.stage;
    this.beat = "met";
    print("LIVING noah");
    words.place(this.toward(NOAH));
    words.say("Noah", "Didn't you see me?", "DidntYouSee", MOUTH);
    clock.after(2.6, () => {
      words.place(new vec3(5, -3, -68));
      words.ask("", "Now look ahead again.", "LookAhead");
      this.beat = "ahead";
    });
  }

  /** The sides come back only once the wearer faces the empty middle again, so they see that nothing had moved. */
  private showBoth(): void {
    const { words, clock } = this.stage;
    this.beat = "both";
    print("LIVING both");
    words.place(new vec3(0, -3, -68));
    clock.over(1.5, (k) => (this.back = k));
    words.say("", "They were here the whole time.", "HereWholeTime");
    clock.after(4.5, () =>
      explain(
        this.stage,
        { who: "Glaucoma", line: "The sides go, and nothing tells you.", voice: "GlaucomaWhat", seconds: 4.2 },
        { who: "What helps", line: "Keep the floor clear.\nSay you are there as you come near.", voice: "GlaucomaHelp", seconds: 3.6 },
        new vec3(0, -30, -56),
      ),
    );
  }

  /** Where words stand when the wearer has turned to this thing. */
  private toward(at: vec3): vec3 {
    return new vec3((at.x / -at.z) * 68, -3, -68);
  }

  /** How far to the side of the head's direction it stands, in degrees. */
  private angleTo(object: SceneObject): number {
    const head = this.stage.camera.getTransform();
    const to = object.getTransform().getWorldPosition().sub(head.getWorldPosition()), ahead = head.back;
    const a = Math.atan2(to.x, -to.z) - Math.atan2(ahead.x, -ahead.z);
    return Math.abs((Math.atan2(Math.sin(a), Math.cos(a)) * 180) / Math.PI);
  }

  private show(side: Side): void {
    (side.look.getComponent("Component.RenderMeshVisual") as RenderMeshVisual).mainMaterial.mainPass.baseColor = new vec4(1, 1, 1, side.seen);
  }

  private side(name: string, look: Texture, height: number, at: vec3): Side {
    const object = person(this.root, name, look, height, at);
    const side = { object: object, look: object.getChild(0), seen: 0, held: 0 };
    this.show(side);
    return side;
  }
}
