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
/** The cosine of how far the wearer may turn from the home before it comes to them: 55 degrees. */
const FAR_OFF = 0.57;

/** Holds the small home, the place the wearer is in, and the ending. */
@component
export class TakeTheirPlace extends BaseScriptComponent {
  @input camera!: SceneObject;
  @input material!: Material;

  /** The seven rooms in order. */
  private places: Place[] = [new DinnerPlace(), new PhotosPlace(), new TeaPlace(), new TvPlace(), new FamilyPlace(), new HallPlace(), new LivingPlace()];
  private visited = new Set<number>();
  private home!: SmallHome;
  private words!: WordsUI;
  private sound!: Sound;
  private here: Place | null = null;
  private room = 0;
  private moving = false;
  private away = 0;
  /** Nothing is shown yet, so the place can still be put right without anybody seeing it move. */
  private unseen = true;
  private clock = new Clock();
  private sceneClock = new Clock();

  onAwake(): void {
    if (!this.camera || !this.material) throw new Error("TakeTheirPlace: camera and material must be set");
    this.createEvent("OnStartEvent").bind(() => this.begin());
  }

  private begin(): void {
    this.settle();
    this.sound = new Sound(this.sceneObject, this.camera);
    this.words = new WordsUI(this.sceneObject, this.sound, () => this.leave(false));
    this.home = new SmallHome(this.sceneObject, this.material, (room) => this.enter(room));
    this.open();
    this.createEvent("UpdateEvent").bind(() => {
      const dt = Math.min(0.1, getDeltaTime());
      this.clock.tick(dt);
      this.words.tick(dt);
      if (this.unseen) this.settle();
      if (this.here) this.live(dt);
      else if (!this.moving) this.follow(dt);
      this.home.breathe(dt);
    });
  }

  /** Everything is set out from where the wearer sits and the way they face. */
  private settle(): void {
    const head = this.camera.getTransform(), t = this.sceneObject.getTransform(), ahead = head.back;
    t.setWorldPosition(head.getWorldPosition());
    t.setWorldRotation(quat.angleAxis(Math.atan2(-ahead.x, -ahead.z), vec3.up()));
  }

  /** Someone who turned their chair, or put the glasses on while looking elsewhere, finds the home in front of them again. */
  private follow(dt: number): void {
    const head = this.camera.getTransform(), t = this.sceneObject.getTransform();
    const ahead = head.back, mine = t.forward.uniformScale(-1);
    const turned = Math.abs(ahead.y) < 0.8 && ahead.x * mine.x + ahead.z * mine.z < FAR_OFF * Math.hypot(ahead.x, ahead.z);
    const moved = head.getWorldPosition().distance(t.getWorldPosition()) > 60;
    this.away = turned || moved ? this.away + dt : 0;
    if (this.away < 2) return;
    this.comeAlong();
  }

  /** The first moments of tracking can put the head anywhere, so where it was once is never trusted for the whole visit. */
  private comeAlong(): void {
    const head = this.camera.getTransform().getWorldPosition();
    print("HOME follows, the head is " + head.distance(this.sceneObject.getTransform().getWorldPosition()).toFixed(0) + " cm from where it was");
    this.away = 0;
    this.settle();
  }

  /** The question a child once asked, then a light in every room. */
  private open(): void {
    this.words.place(new vec3(0, 6, -68));
    this.moving = true;
    this.clock.after(0.6, () => this.words.say("A child", "Mum, what is it like to be them?", "Opening"));
    this.clock.after(1.2, () => {
      this.unseen = false;
      this.travel(null, 0, () => {});
    });
    this.clock.after(2.7, () => this.sound.effect("Lights"));
    this.places.forEach((_, room) => this.clock.after(2.7 + room * 0.22, () => this.home.wake(room)));
    this.clock.after(4.9, () => {
      this.moving = false;
      this.welcome(true);
    });
  }

  private welcome(first = false): void {
    this.words.place(new vec3(0, 6, -68));
    const line = "Someone lives in every room.\nPinch one to take their place.";
    if (first) this.words.ask("", line, "Welcome", undefined, false);
    else this.words.say("", line, null);
    this.home.invite(this.places.findIndex((_, room) => !this.visited.has(room)));
  }

  private enter(room: number): void {
    if (this.here || this.moving) return;
    if (this.camera.getTransform().getWorldPosition().distance(this.sceneObject.getTransform().getWorldPosition()) > 60) this.comeAlong();
    this.moving = true;
    this.words.hush();
    this.home.invite(-1);
    this.sound.effect("Enter");
    print("HOME enter " + (room + 1));
    this.travel(room, 1, () => {
      this.home.object.enabled = false;
      this.moving = false;
      this.room = room;
      this.here = this.places[room];
      this.safely(() =>
        this.places[room].enter({
          root: this.sceneObject,
          camera: this.camera,
          material: this.material,
          clock: this.sceneClock,
          words: this.words,
          sound: this.sound,
          leave: () => this.leave(true),
        }),
      );
    });
  }

  private live(dt: number): void {
    this.safely(() => {
      this.sceneClock.tick(dt);
      if (this.here) this.here.update(dt);
    });
  }

  /** A scene that breaks brings the wearer home instead of leaving them in an empty room. */
  private safely(act: () => void): void {
    try {
      act();
    } catch (e) {
      print("HOME scene broke: " + e);
      if (this.here) this.leave(false);
    }
  }

  /** seen: the wearer lived it to the end. A scene left early stays dark and can be tried again. */
  private leave(seen: boolean): void {
    const old = this.here;
    if (!old) return;
    this.here = null;
    this.sceneClock.clear();
    this.words.hush();
    this.words.withdraw();
    this.sound.backgroundVolume(0);
    this.sound.effect("Leave");
    const built = old.exit();
    if (built) {
      built.enabled = false;
      this.clock.after(1, () => built.destroy());
    }
    const first = seen && !this.visited.has(this.room);
    if (seen) this.visited.add(this.room);
    this.home.object.enabled = true;
    if (seen) this.home.light(this.room);
    print("HOME lit " + this.visited.size);
    this.moving = true;
    this.travel(this.room, 0, () => {
      this.moving = false;
      if (first && this.visited.size === this.places.length) this.end();
      else this.welcome();
    });
  }

  private end(): void {
    this.words.place(new vec3(0, 6, -68));
    this.sound.effect("Lights");
    this.words.say("", "Who near you lives like this?", "WhoNearYou");
    this.clock.after(4, () => {
      if (this.here || this.moving) return;
      this.words.say("", "What will you do for them?", "WhatWillYouDo");
      print("HOME end");
    });
  }

  /** Into a room (1) or out of it (0). With no room, the home rises from the table. */
  private travel(room: number | null, to: number, end: () => void): void {
    this.home.object.enabled = true;
    this.clock.over(room === null ? 0.9 : 0.8, (k) => {
      if (room === null) this.home.stand(HOME_SIZE * Math.max(0.001, k));
      else this.home.approach(room, HOME_SIZE, to === 1 ? k : 1 - k);
    }, end);
  }
}
