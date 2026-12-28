import { explain, gazeAt, Place, Stage } from "./Place";
import { box, child, picture } from "./Shapes";

type Photo = { name: string; middle: vec3; gone: SceneObject; amount: number; looked: number };

const FAR = -112, WIDTH = 19, HEIGHT = WIDTH * 1.25;

/**
 * Macular degeneration. The face the wearer looks straight at goes, and comes back when they look beside it.
 * The glasses give the direction of the head, so the head stands for the eyes.
 */
export class PhotosPlace implements Place {
  readonly name = "Photo wall";
  private stage!: Stage;
  private root!: SceneObject;
  private photos: Photo[] = [];
  private beat: "asked" | "told" | "searching" | "found" = "asked";
  private beside = 0;
  private lost = "";

  enter(stage: Stage): void {
    this.stage = stage;
    this.photos = [];
    this.beat = "asked";
    this.beside = 0;
    this.root = child(stage.root, "Photos", new vec3(0, -7, FAR));
    this.hang("Boy", -11.5, 13, 0.43, requireAsset("../Pictures/photo-boy.jpg") as Texture, requireAsset("../Pictures/photo-boy-gone.png") as Texture);
    this.hang("Aunt", 11.5, 13, 0.38, requireAsset("../Pictures/photo-aunt.jpg") as Texture, requireAsset("../Pictures/photo-aunt-gone.png") as Texture);
    this.hang("Nora", -11.5, -14, 0.375, requireAsset("../Pictures/photo-nora.jpg") as Texture, requireAsset("../Pictures/photo-nora-gone.png") as Texture);
    this.hang("Grandpa", 11.5, -14, 0.45, requireAsset("../Pictures/photo-grandpa.jpg") as Texture, requireAsset("../Pictures/photo-grandpa-gone.png") as Texture);
    stage.words.place(new vec3(0, -23.5, -68));
    stage.clock.after(1, () => this.ask());
  }

  update(dt: number): void {
    const gaze = gazeAt(this.stage, FAR);
    for (const photo of this.photos) {
      const d = gaze ? Math.hypot(gaze.x - photo.middle.x, gaze.y - photo.middle.y) : 1e3;
      const target = Math.max(0, Math.min(1, (9.5 - d) / 3));
      photo.amount += (target - photo.amount) * Math.min(1, dt * 9);
      const visual = photo.gone.getComponent("Component.RenderMeshVisual") as RenderMeshVisual;
      visual.mainMaterial.mainPass.baseColor = new vec4(1, 1, 1, photo.amount);
      if (d < 6.5) {
        photo.looked += dt;
        if (this.lost !== photo.name) print("PHOTO gone " + photo.name);
        this.lost = photo.name;
      } else if (this.lost === photo.name && d > 9.5) {
        this.lost = "";
        print("PHOTO back " + photo.name);
      }
      if (photo.name !== "Nora") continue;
      if (this.beat === "asked" && photo.looked > 2.5) this.told();
      this.beside = this.beat === "searching" && d > 9.5 && d < 17 ? this.beside + dt : 0;
      if (this.beside > 1) this.found();
    }
  }

  exit(): SceneObject {
    return this.root;
  }

  private ask(): void {
    if (this.beat !== "asked") return;
    this.stage.words.say("Theo", "Grandma, who is the one in the red scarf?\nLook at her face.", "WhosLaughing");
    this.stage.clock.after(14, () => this.ask());
  }

  private told(): void {
    const { words, clock } = this.stage;
    this.beat = "told";
    words.say("Theo", "Don't you know her, Grandma?", "DontYouKnow");
    clock.after(3, () => {
      words.say("", "Each face goes when you look at it.\nLook just beside the red scarf.", "BesideFace");
      clock.after(3.5, () => (this.beat = "searching"));
    });
  }

  private found(): void {
    this.beat = "found";
    this.beside = 0;
    this.stage.words.say("", "There she is.\nYour daughter, Nora.", "ThereSheIs");
    this.stage.clock.after(4, () =>
      explain(
        this.stage,
        { who: "Macular degeneration", line: "It may be like this: what you look straight at is what you lose.", voice: "MacularWhat", seconds: 5.2 },
        { who: "What helps", line: "Say your name when you come in. Give them time to look beside you.", voice: "MacularHelp", seconds: 3.6 },
        new vec3(0, -30, -62),
      ),
    );
  }

  /** face: how far down the photo the middle of the face is, from 0 to 1. */
  private hang(name: string, x: number, y: number, face: number, photo: Texture, gone: Texture): void {
    const frame = child(this.root, name, new vec3(x, y, 0));
    box(frame, "Frame", new vec3(WIDTH + 1.8, HEIGHT + 1.8, 1), this.stage.material, new vec4(0.62, 0.42, 0.26, 1), new vec3(0, 0, -0.7));
    picture(frame, "Photo", WIDTH, HEIGHT, photo);
    const smudge = picture(frame, "Gone", WIDTH, HEIGHT, gone, new vec3(0, 0, 0.3));
    const middle = new vec3(x, y - 7 + (0.5 - face) * HEIGHT, FAR);
    this.photos.push({ name: name, middle: middle, gone: smudge, amount: 0, looked: 0 });
  }
}
