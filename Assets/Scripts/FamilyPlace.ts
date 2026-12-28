import { Interactable } from "InteractionKit.lspkg/Components/Interaction/Interactable/Interactable";
import { explain, Place, Stage } from "./Place";
import { box, boxCollider, child, lathe, person, picture } from "./Shapes";

type Relative = { object: SceneObject; at: vec3; talking: number };
const BACK = -170;
const CARD = new vec3(0, -25, -58);

/** Aphasia. The family asks something simple, and the words that arrive are not words. */
export class FamilyPlace implements Place {
  readonly name = "Family gathering";
  private stage!: Stage;
  private root!: SceneObject;
  private people: Relative[] = [];
  private card!: SceneObject;
  private waiting = false;
  private time = 0;

  enter(stage: Stage): void {
    this.stage = stage;
    this.waiting = false;
    this.people = [];
    this.root = child(stage.root, "Family");
    const m = stage.material;
    lathe(this.root, "Table", [[0, 0], [27, 0], [28, -0.6], [28, -1.8], [0, -1.8]], m, new vec4(0.6, 0.42, 0.28, 1), new vec3(0, -30, -74));
    this.join("Ben", requireAsset("../Pictures/ben.png") as Texture, 108, -44, -80);
    this.join("Maya", requireAsset("../Pictures/maya.png") as Texture, 88, 0, -66);
    this.join("Anna", requireAsset("../Pictures/anna.png") as Texture, 108, 41, -89);
    this.card = child(this.root, "Card", CARD);
    this.card.getTransform().setLocalRotation(quat.angleAxis(-1.05, vec3.right()));
    box(this.card, "Paper", new vec3(12, 12, 0.4), m, new vec4(0.98, 0.95, 0.82, 1), new vec3(0, 0, -0.3));
    picture(this.card, "Drawing", 11, 11, requireAsset("../Pictures/card-tea.jpg") as Texture);
    stage.words.place(new vec3(0, 10, -68));
    stage.clock.after(1, () => this.talk());
  }

  update(dt: number): void {
    this.time += dt;
    this.people.forEach((p, i) => {
      p.talking = Math.max(0, p.talking - dt);
      const up = p.talking > 0 ? Math.abs(Math.sin(this.time * 6 + i)) * 1.5 : 0;
      p.object.getTransform().setLocalPosition(p.at.add(new vec3(0, up, 0)));
    });
    if (this.waiting) this.card.getTransform().setLocalPosition(CARD.add(new vec3(0, 0.8 + Math.sin(this.time * 4) * 0.8, 0)));
  }

  exit(): SceneObject {
    return this.root;
  }

  /** Three people, one after another and then together. */
  private talk(): void {
    const { words, clock, sound } = this.stage, mouth = (i: number) => this.mouth(i);
    this.people[1].talking = 4;
    words.say("Maya", "Mum, do you blenter the sorvel now,\nor shall we gremmet after the pallow?", "MayaLost", mouth(1));
    clock.after(4.6, () => {
      this.people[0].talking = 3.7;
      words.say("Ben", "She dorn't prennel it. Mum! The sorvel!\nNow, or after the pallow?", "BenLost", mouth(0));
      clock.after(2.4, () => {
        this.people[2].talking = 2;
        sound.over("AnnaLost", mouth(2));
      });
      clock.after(5, () => {
        words.ask("", "They are waiting for you.\nPinch the card on the table.", "NoWords");
        this.waiting = true;
        boxCollider(this.card, new vec3(13, 13, 2));
        const touch = this.card.createComponent(Interactable.getTypeName()) as Interactable;
        touch.onTriggerStart.add(() => this.show());
      });
    });
  }

  private mouth(i: number): vec3 {
    return new vec3(this.people[i].at.x, 10, BACK);
  }

  private show(): void {
    if (!this.waiting) return;
    this.waiting = false;
    const { words, clock } = this.stage;
    const t = this.card.getTransform(), up = new vec3(0, -12, -64);
    print("FAMILY card");
    words.hush();
    clock.over(0.8, (k) => {
      t.setLocalPosition(vec3.lerp(CARD, up, k));
      t.setLocalRotation(quat.angleAxis(-1.05 * (1 - k), vec3.right()));
    });
    clock.after(1.2, () => {
      this.people[1].talking = 1.2;
      words.say("Maya", "Cup of tea, Mum?", "TeaMum", this.mouth(1));
      clock.after(1.4, () => words.offer("Yes", new vec3(0, -22.5, -58), 10, () => this.yes()));
    });
  }

  private yes(): void {
    this.people[1].talking = 0.9;
    this.stage.words.say("Maya", "Lovely. Tea it is.", "TeaGood", this.mouth(1));
    this.stage.clock.after(2.6, () =>
      explain(
        this.stage,
        { who: "Aphasia", line: "The words arrive, and their meaning does not. You are still you.", voice: "AphasiaWhat", seconds: 5.6 },
        { who: "What helps", line: "One person speaks. Short sentences.\nShow a picture.", voice: "AphasiaHelp", seconds: 3.5 },
        new vec3(0, -22.5, -58),
      ),
    );
  }

  private join(name: string, look: Texture, height: number, x: number, foot: number): void {
    const at = new vec3(x, foot, BACK);
    this.people.push({ object: person(this.root, name, look, height, at), at: at, talking: 0 });
  }
}
