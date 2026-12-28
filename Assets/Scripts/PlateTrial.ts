import { Interactable } from "InteractionKit.lspkg/Components/Interaction/Interactable/Interactable";
import { InteractorEvent } from "InteractionKit.lspkg/Core/Interactor/InteractorEvent";

type Food = { object: SceneObject; transform: Transform; shown: number };

/** The deciding trial: a plate that turns by hand, and whatever lies left of the wearer's gaze goes missing. */
@component
export class PlateTrial extends BaseScriptComponent {
  @input camera: SceneObject;
  @input material: Material;

  private plate: SceneObject;
  private foods: Food[] = [];
  private lastAngle: number | null = null;
  private missing = -1;

  onAwake(): void {
    this.plate = global.scene.createSceneObject("Plate");
    this.plate.setParent(this.sceneObject);
    // Profile of radius and height, in centimetres.
    this.addShape(this.plate, "Dish", [[0, 0], [9, 0], [13, 1.6], [13.4, 1.8], [13.2, 1.2], [9, -0.5], [0, -0.5]], new vec4(0.92, 0.93, 0.96, 1), vec3.zero());
    const kinds: { profile: number[][]; color: vec4 }[] = [
      { profile: this.ball(1.5), color: new vec4(0.85, 0.12, 0.08, 1) },
      { profile: this.ball(1.0), color: new vec4(0.25, 0.62, 0.15, 1) },
      { profile: [[0, 1.2], [1.7, 1.2], [1.8, 0], [0, 0]], color: new vec4(0.95, 0.45, 0.05, 1) },
    ];
    for (let i = 0; i < 16; i++) {
      const outer = i < 10;
      const angle = ((i % (outer ? 10 : 6)) / (outer ? 10 : 6)) * 2 * Math.PI + (outer ? 0.31 : 0.52);
      const radius = outer ? 8 : 4;
      const kind = kinds[i % 3];
      const object = this.addShape(this.plate, "Food" + i, kind.profile, kind.color, new vec3(Math.cos(angle) * radius, 0.1, Math.sin(angle) * radius));
      this.foods.push({ object: object, transform: object.getTransform(), shown: 1 });
    }
    const collider = this.plate.createComponent("Physics.ColliderComponent") as ColliderComponent;
    const box = Shape.createBoxShape();
    box.size = new vec3(27, 4, 27);
    collider.shape = box;
    const interactable = this.plate.createComponent(Interactable.getTypeName()) as Interactable;

    this.createEvent("OnStartEvent").bind(() => {
      interactable.onTriggerStart.add((e: InteractorEvent) => (this.lastAngle = this.angleOf(e)));
      interactable.onTriggerUpdate.add((e: InteractorEvent) => this.turn(e));
      interactable.onTriggerEnd.add(() => (this.lastAngle = null));
      interactable.onTriggerCanceled.add(() => (this.lastAngle = null));
    });
    this.createEvent("UpdateEvent").bind(() => this.hideLeft());
  }

  private angleOf(e: InteractorEvent): number | null {
    const p = e.interactor.startPoint && e.interactor.direction ? this.onPlatePlane(e.interactor.startPoint, e.interactor.direction) : null;
    if (!p) return null;
    const c = this.plate.getTransform().getWorldPosition();
    // Near the middle a small move is a huge angle, so the grip counts only away from it.
    return Math.hypot(p.x - c.x, p.z - c.z) < 3 ? null : Math.atan2(p.x - c.x, p.z - c.z);
  }

  private onPlatePlane(from: vec3, direction: vec3): vec3 | null {
    const c = this.plate.getTransform().getWorldPosition();
    if (Math.abs(direction.y) < 0.001) return null;
    const t = (c.y - from.y) / direction.y;
    return t > 0 ? from.add(direction.uniformScale(t)) : null;
  }

  private turn(e: InteractorEvent): void {
    const now = this.angleOf(e);
    if (now !== null && this.lastAngle !== null) {
      const t = this.plate.getTransform();
      t.setWorldRotation(quat.angleAxis(now - this.lastAngle, vec3.up()).multiply(t.getWorldRotation()));
    }
    this.lastAngle = now;
  }

  /** Left is measured from the head: from where it is, along where it looks. It follows the wearer. */
  private hideLeft(): void {
    const head = this.camera.getTransform();
    const eye = head.getWorldPosition();
    const right = head.right;
    const middle = this.plate.getTransform().getWorldPosition().sub(eye).dot(right);
    let missing = 0;
    for (const f of this.foods) {
      const side = f.transform.getWorldPosition().sub(eye).dot(right) - Math.max(-6, Math.min(6, middle)) ;
      const target = side < 0 ? 0 : 1;
      if (!target) missing++;
      f.shown += (target - f.shown) * Math.min(1, getDeltaTime() * 8);
      f.transform.setLocalScale(vec3.one().uniformScale(Math.max(0.001, f.shown)));
    }
    if (missing !== this.missing) {
      this.missing = missing;
      print("PLATE missing " + missing + " of " + this.foods.length);
    }
  }

  private ball(r: number): number[][] {
    const out: number[][] = [];
    for (let i = 0; i <= 8; i++) out.push([Math.sin((i / 8) * Math.PI) * r, r + Math.cos((i / 8) * Math.PI) * r]);
    return out;
  }

  /** Turns a profile around the vertical axis. */
  private addShape(parent: SceneObject, name: string, profile: number[][], color: vec4, at: vec3): SceneObject {
    const object = global.scene.createSceneObject(name);
    object.setParent(parent);
    object.getTransform().setLocalPosition(at);
    const steps = 32;
    const builder = new MeshBuilder([{ name: "position", components: 3 }, { name: "normal", components: 3, normalized: true }, { name: "texture0", components: 2 }]);
    builder.topology = MeshTopology.Triangles;
    builder.indexType = MeshIndexType.UInt16;
    for (let i = 0; i + 1 < profile.length; i++) {
      const a = profile[i], b = profile[i + 1];
      const len = Math.max(0.0001, Math.hypot(b[0] - a[0], b[1] - a[1]));
      const nr = -(b[1] - a[1]) / len, ny = (b[0] - a[0]) / len;
      const base = builder.getVerticesCount();
      for (let s = 0; s <= steps; s++) {
        const c = Math.cos((s / steps) * 2 * Math.PI), d = Math.sin((s / steps) * 2 * Math.PI);
        builder.appendVerticesInterleaved([a[0] * c, a[1], a[0] * d, nr * c, ny, nr * d, 0, 0, b[0] * c, b[1], b[0] * d, nr * c, ny, nr * d, 1, 1]);
      }
      for (let s = 0; s < steps; s++) {
        const k = base + s * 2;
        builder.appendIndices([k, k + 2, k + 1, k + 1, k + 2, k + 3]);
      }
    }
    const visual = object.createComponent("Component.RenderMeshVisual") as RenderMeshVisual;
    visual.mesh = builder.getMesh();
    const material = this.material.clone();
    material.mainPass.baseColor = color;
    visual.mainMaterial = material;
    builder.updateMesh();
    return object;
  }
}
