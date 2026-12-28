import { Interactable } from "InteractionKit.lspkg/Components/Interaction/Interactable/Interactable";
import { box, boxCollider, child, lathe, paint } from "./Shapes";

const CLOSED = new vec4(0.12, 0.15, 0.22, 1);
const OPEN = new vec4(0.5, 0.66, 0.9, 1);
const LIT = new vec4(1, 0.74, 0.4, 1);
const HOVER = new vec4(0.85, 0.95, 1, 1);

/** Where it stands from the wearer's eyes, how it leans to them, and where a room comes to when it is entered. */
const HERE = new vec3(0, -21, -66), LEAN = quat.angleAxis(-0.3, vec3.right()), EYES = new vec3(0, -7, -60);

/** The small home on the table: seven rooms, one for each place. It is the way in and out. */
export class SmallHome {
  readonly object: SceneObject;
  private walls: SceneObject[] = [];
  private lit: boolean[] = [];
  private awake: boolean[] = [];
  private hovered = -1;
  private next = -1;
  private time = 0;

  constructor(parent: SceneObject, private material: Material, onChoose: (room: number) => void) {
    this.object = child(parent, "SmallHome", HERE);
    this.object.getTransform().setLocalRotation(LEAN);
    this.stand(0.001);
    const wood = new vec4(0.95, 0.75, 0.52, 1), roof = new vec4(0.95, 0.4, 0.3, 1);
    box(this.object, "Base", new vec3(37, 1, 12), material, wood, new vec3(0, -0.5, 0));
    box(this.object, "Floor", new vec3(35, 0.6, 10), material, wood, new vec3(0, 9.3, 0));
    box(this.object, "Ceiling", new vec3(35, 0.6, 10), material, wood, new vec3(0, 18.9, 0));
    for (const side of [-1, 1]) {
      const slope = box(this.object, "Roof", new vec3(20.5, 0.8, 12), material, roof, new vec3(side * 9.3, 23.4, 0));
      slope.getTransform().setLocalRotation(quat.angleAxis(-side * 0.42, vec3.forward()));
    }
    // Three rooms below and four above, in the order the places are built.
    for (let i = 0; i < 7; i++) {
      const below = i < 3;
      const width = below ? 34 / 3 : 34 / 4;
      const x = -17 + width * ((below ? i : i - 3) + 0.5);
      const room = child(this.object, "Room" + (i + 1), new vec3(x, below ? 4.5 : 14.1, 0));
      this.walls.push(box(room, "Back", new vec3(width - 0.8, 8.6, 0.5), material, CLOSED, new vec3(0, 0, -4.5)));
      box(room, "Side", new vec3(0.5, 9, 9.6), material, wood, new vec3(-width / 2, 0, 0));
      if (i === 2 || i === 6) box(room, "Side", new vec3(0.5, 9, 9.6), material, wood, new vec3(width / 2, 0, 0));
      this.furnish(i, room);
      this.lit.push(false);
      this.awake.push(false);
      boxCollider(room, new vec3(width - 0.6, 9, 9));
      const touch = room.createComponent(Interactable.getTypeName()) as Interactable;
      touch.onHoverEnter.add(() => this.color((this.hovered = i)));
      touch.onHoverExit.add(() => {
        if (this.hovered === i) this.hovered = -1;
        this.color(i);
      });
      touch.onTriggerEnd.add(() => onChoose(i));
    }
  }

  light(room: number): void {
    this.lit[room] = true;
    this.color(room);
  }

  /** The light goes on in a room for the first time. */
  wake(room: number): void {
    this.awake[room] = true;
    this.color(room);
  }

  /** This room breathes, so that nobody has to choose. -1 for none. */
  invite(room: number): void {
    const before = this.next;
    this.next = room;
    if (before >= 0) this.color(before);
  }

  breathe(dt: number): void {
    this.time += dt;
    if (this.next < 0 || this.next === this.hovered) return;
    const k = 0.5 - 0.5 * Math.cos(this.time * 2.6);
    paint(this.walls[this.next], vec4.lerp(OPEN, HOVER, k * 0.8));
  }

  stand(size: number): void {
    const t = this.object.getTransform();
    t.setLocalPosition(HERE);
    t.setLocalScale(vec3.one().uniformScale(size));
  }

  /** k from 0, standing on the table, to 1: the chosen room has come up to the wearer's eyes and filled them. */
  approach(room: number, size: number, k: number): void {
    const t = this.object.getTransform(), inside = this.walls[room].getParent().getTransform().getLocalPosition();
    const from = HERE.add(LEAN.multiplyVec3(inside.uniformScale(size))), now = size * (1 + 1.9 * k);
    t.setLocalScale(vec3.one().uniformScale(now));
    t.setLocalPosition(vec3.lerp(from, EYES, k).sub(LEAN.multiplyVec3(inside.uniformScale(now))));
  }

  private color(room: number): void {
    paint(this.walls[room], this.hovered === room ? HOVER : this.lit[room] ? LIT : this.awake[room] ? OPEN : CLOSED);
  }

  /** One thing in each room says what it is, with no words. */
  private furnish(i: number, room: SceneObject): void {
    const m = this.material, white = new vec4(0.92, 0.9, 0.85, 1), wood = new vec4(0.75, 0.55, 0.36, 1), blue = new vec4(0.35, 0.5, 0.7, 1);
    const thing = child(room, "Thing", new vec3(0, -4.2, 0));
    const at = (x: number, y: number, z: number) => new vec3(x, y, z);
    if (i === 0) {
      lathe(thing, "Table", [[0, 3], [3.6, 3], [3.6, 2.6], [0.4, 2.6], [0.4, 0], [0, 0]], m, wood, at(0, 0, 1));
      lathe(thing, "Dish", [[0, 0.1], [1.4, 0.1], [2, 0.4], [1.4, 0], [0, 0]], m, white, at(0, 3.1, 1));
    } else if (i === 1) {
      for (const [x, y, w, h] of [[-2.6, 5, 2.6, 3], [0.8, 5.6, 2.8, 2.2], [0.8, 2.7, 3, 2.4]]) box(thing, "Photo", at(w, h, 0.3), m, white, at(x, y, -4));
    } else if (i === 2) {
      box(thing, "Tray", at(6, 0.4, 3.6), m, wood, at(0, 2, 1));
      lathe(thing, "Cup", [[0, 0.2], [0.8, 0.2], [1.2, 2], [1.3, 2], [0.8, 0], [0, 0]], m, white, at(1.3, 2.2, 1));
      lathe(thing, "Pot", [[0, 2.6], [0.6, 2.4], [1.4, 1.2], [1, 0], [0, 0]], m, blue, at(-1.3, 2.2, 1));
    } else if (i === 3) {
      box(thing, "TV", at(5.4, 3.4, 0.4), m, blue, at(0, 4, -3));
      box(thing, "Stand", at(5, 1.4, 1.8), m, wood, at(0, 0.8, -3));
    } else if (i === 4) {
      for (const x of [-2, 0, 2]) {
        lathe(thing, "Body", [[0, 2.4], [0.7, 2], [0.9, 0], [0, 0]], m, x === 0 ? white : blue, at(x, 0, 1));
        lathe(thing, "Head", [[0, 1.4], [0.5, 1.2], [0.7, 0.7], [0.5, 0.2], [0, 0]], m, white, at(x, 2.5, 1));
      }
    } else if (i === 5) {
      box(thing, "Rug", at(4, 0.2, 6), m, new vec4(0.12, 0.14, 0.2, 1), at(0, 0.1, 0.5));
      box(thing, "Door", at(3, 5.6, 0.3), m, wood, at(0, 2.8, -4));
    } else {
      box(thing, "Sofa", at(5, 1.6, 2.4), m, blue, at(0, 0.8, -2.4));
      box(thing, "SofaBack", at(5, 2.6, 0.8), m, blue, at(0, 2, -3.6));
      lathe(thing, "Ball", [[0, 1.6], [0.57, 1.37], [0.8, 0.8], [0.57, 0.23], [0, 0]], m, new vec4(0.9, 0.3, 0.2, 1), at(2.2, 0, 2.4));
    }
  }
}
