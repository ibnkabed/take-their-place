import { Clock } from "./Clock";
import { DinnerPlace } from "./DinnerPlace";
import { FamilyPlace } from "./FamilyPlace";
import { HallPlace } from "./HallPlace";
import { LivingPlace } from "./LivingPlace";
import { PhotosPlace } from "./PhotosPlace";
import { Place } from "./Place";
import { SmallHome } from "./SmallHome";
import { Sound } from "./Sound";
import { TeaPlace } from "./TeaPlace";
import { TvPlace } from "./TvPlace";
import { WordsUI } from "./WordsUI";

/** The small home is built 37 cm wide; this keeps all of it inside the narrow view. */
const HOME_SIZE = 0.86;

/** Holds the small home, the place the wearer is in, and the ending. */
@component
export class TakeTheirPlace extends BaseScriptComponent {
  @input camera!: SceneObject;
  @input material!: Material;

  /** The seven rooms in order. */
  private places: (Place | null)[] = [new DinnerPlace(), new PhotosPlace(), new TeaPlace(), new TvPlace(), new FamilyPlace(), new HallPlace(), new LivingPlace()];
  private visited = new Set<number>();
  private home!: SmallHome;
  private words!: WordsUI;
  private sound!: Sound;
  private here: Place | null = null;
  private moving = false;
  private clock = new Clock();
  private sceneClock = new Clock();

  onAwake(): void {
    if (!this.camera || !this.material) throw new Error("TakeTheirPlace: camera and material must be set");
    this.createEvent("OnStartEvent").bind(() => this.begin());
  }

  private begin(): void {
    // Everything is set out from where the wearer sits and the way they face.
    const head = this.camera.getTransform();
    const t = this.sceneObject.getTransform();
    t.setWorldPosition(head.getWorldPosition());
    const ahead = head.back;
    t.setWorldRotation(quat.angleAxis(Math.atan2(-ahead.x, -ahead.z), vec3.up()));
    this.sound = new Sound(this.sceneObject);
    this.words = new WordsUI(this.sceneObject, this.sound);
    this.home = new SmallHome(this.sceneObject, this.material, this.places.map((p) => p !== null), (room) => this.enter(room));
    this.home.object.getTransform().setLocalScale(vec3.one().uniformScale(HOME_SIZE));
    this.welcome();
    this.createEvent("UpdateEvent").bind(() => {
      const dt = Math.min(0.1, getDeltaTime());
      this.clock.tick(dt);
      this.sceneClock.tick(dt);
      if (this.here) this.here.update(dt);
    });
  }

  private welcome(): void {
    this.words.place(new vec3(0, 6, -68));
    this.words.say("", "Someone lives in every room.\nTouch one to take their place.", "Welcome");
  }

  private enter(room: number): void {
    const place = this.places[room];
    if (this.here || this.moving || !place) return;
    this.moving = true;
    this.words.hush();
    this.sound.effect("Enter");
    print("HOME enter " + (room + 1));
    this.scaleHome(1, 0, () => {
      this.home.object.enabled = false;
      this.moving = false;
      this.here = place;
      place.enter({
        root: this.sceneObject,
        camera: this.camera,
        material: this.material,
        clock: this.sceneClock,
        words: this.words,
        sound: this.sound,
        leave: () => this.leave(room),
      });
    });
  }

  private leave(room: number): void {
    this.sceneClock.clear();
    this.words.hush();
    this.words.withdraw();
    this.sound.effect("Leave");
    if (this.here) {
      const old = this.here.exit();
      old.enabled = false;
      this.clock.after(1, () => old.destroy());
    }
    this.here = null;
    this.visited.add(room);
    this.home.object.enabled = true;
    this.home.light(room);
    print("HOME lit " + this.visited.size);
    this.moving = true;
    this.scaleHome(0, 1, () => {
      this.moving = false;
      if (this.visited.size < this.places.filter((p) => p !== null).length) this.welcome();
      else this.end();
    });
  }

  private end(): void {
    this.words.place(new vec3(0, 6, -68));
    this.words.say("", "Who near you lives like this?", "WhoNearYou");
    this.clock.after(4, () => {
      this.words.say("", "What will you do for them?", "WhatWillYouDo");
      print("HOME end");
    });
  }

  private scaleHome(from: number, to: number, end: () => void): void {
    const t = this.home.object.getTransform();
    this.clock.over(0.7, (k) => t.setLocalScale(vec3.one().uniformScale(HOME_SIZE * Math.max(0.001, from + (to - from) * k))), end);
  }
}
