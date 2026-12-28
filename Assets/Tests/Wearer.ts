import { Interactable } from "InteractionKit.lspkg/Components/Interaction/Interactable/Interactable";
import { findInteractableByName, isEnabled } from "Leaf.lspkg/Interactors/InteractableUtils";
import { DefaultLeafInteractor } from "Leaf.lspkg/Interactors/interactor/DefaultLeafInteractor";
import { IKBodyInteractor } from "Leaf.lspkg/Interactors/interactor/ik/IKBodyInteractor";
import { LeafLifecycle } from "Leaf.lspkg/Utils/common/LeafLifecycle";
import { DEFAULT_EVENT_TIMEOUT_MS, findSceneObjectByName, nextFrame, sleep, waitUntil } from "Leaf.lspkg/Utils/common/Utils";

/**
 * Someone wearing the glasses in a test: looks, pinches, carries, and reads the words in the air.
 * It reads only what a wearer could see, never the private state of a scene.
 */
export class Wearer {
  private hand = new DefaultLeafInteractor("TestHand");
  private camera: SceneObject;
  /** Everything that was in the air since the wearer entered, in order, with who said it. */
  heard: string[] = [];

  constructor(private reach: boolean) {
    this.camera = this.find("Camera Object");
    this.hand.eventTimeoutMs = DEFAULT_EVENT_TIMEOUT_MS;
    this.listen();
    // The head is turned by the test, so the preview's own tracking rests until the test ends.
    const tracking = this.camera.getComponent("Component.DeviceTracking") as DeviceTracking;
    tracking.enabled = false;
    LeafLifecycle.getInstance().onCleanup.add(() => (tracking.enabled = true));
  }

  find(name: string): SceneObject {
    const object = findSceneObjectByName(name);
    if (!object) throw new Error('Nothing in the scene is called "' + name + '"');
    return object;
  }

  exists(name: string): boolean {
    return !!findSceneObjectByName(name);
  }

  /** Turns the head toward a point, measured from where the wearer sits. */
  async look(x: number, y: number, z: number): Promise<void> {
    const t = this.camera.getTransform(), from = t.getWorldRotation();
    const to = quat.lookAt(this.world(new vec3(x, y, z)).sub(t.getWorldPosition()).normalize().uniformScale(-1), vec3.up());
    for (let i = 1; i <= 15; i++) {
      t.setWorldRotation(quat.slerp(from, to, i / 15));
      await nextFrame();
    }
  }

  async pinch(name: string): Promise<void> {
    const target = await this.reachable(name);
    if (!this.reach) return this.hand.trigger(target);
    // A whole arm that must really get there. With no fallback, what it cannot reach fails the test.
    // It goes after each touch: while it exists it holds the head on the last thing touched, and no wearer does.
    const body = new IKBodyInteractor();
    try {
      await body.trigger(target);
    } finally {
      body.destroy();
    }
  }

  async choose(label: string): Promise<void> {
    await this.pinch("Choice " + label);
  }

  /** Holds something and moves the hand along a path, given from 0 to 1, in centimetres from where it began. */
  async carry(name: string, seconds: number, path: (k: number) => vec3): Promise<void> {
    const target = await this.reachable(name);
    const step = new vec3(0.001, 0, 0);
    let begun = -1, last = vec3.zero();
    const stop = target.onDragUpdate.add(() => {
      if (begun < 0) begun = getTime();
      const now = path(Math.min(1, (getTime() - begun) / seconds)), move = now.sub(last);
      step.x = move.x;
      step.y = move.y;
      step.z = move.z;
      last = now;
    });
    try {
      await this.hand.drag(target, step, (seconds + 1) * 1000);
    } finally {
      stop();
    }
  }

  /** Waits until these words are in the air. */
  async reads(words: string, seconds = 12): Promise<void> {
    await waitUntil(() => this.said().includes(words), seconds * 1000, () => 'expected "' + words + '", the words are "' + this.said() + '"');
  }

  private listen(): void {
    const events = this.find("Line").createComponent("ScriptComponent") as ScriptComponent;
    events.createEvent("UpdateEvent").bind(() => {
      const said = this.said();
      if (said !== this.heard[this.heard.length - 1]) this.heard.push(said);
    });
    LeafLifecycle.getInstance().onCleanup.add(() => events.destroy());
  }

  /** Who speaks, and what they say. */
  said(): string {
    return (this.find("Speaker").getComponent("Component.Text") as Text).text + ": " + this.line();
  }

  line(): string {
    return (this.find("Line").getComponent("Component.Text") as Text).text.replace(/\n/g, " ");
  }

  canTouch(name: string): boolean {
    return isEnabled(findInteractableByName(name, undefined, true));
  }

  /** How much of a picture is there, from 0 to 1. */
  shown(picture: SceneObject): number {
    return (picture.getComponent("Component.RenderMeshVisual") as RenderMeshVisual).mainMaterial.mainPass.baseColor.a;
  }

  color(object: SceneObject): vec4 {
    return (object.getComponent("Component.RenderMeshVisual") as RenderMeshVisual).mainMaterial.mainPass.baseColor;
  }

  /** From the wearer's seat, in centimetres. */
  place(object: SceneObject): vec3 {
    return this.find("SmallHome").getParent().getTransform().getInvertedWorldTransform().multiplyPoint(object.getTransform().getWorldPosition());
  }

  part(parent: SceneObject, name: string): SceneObject {
    for (const one of parent.children) if (one.name === name) return one;
    throw new Error('"' + parent.name + '" has no "' + name + '"');
  }

  async wait(seconds: number): Promise<void> {
    await sleep(seconds * 1000);
  }

  private async reachable(name: string): Promise<Interactable> {
    await waitUntil(() => this.canTouch(name), 15000, () => '"' + name + '" cannot be touched; the words are "' + this.line() + '"');
    await nextFrame();
    return findInteractableByName(name, undefined, true)!;
  }

  private world(at: vec3): vec3 {
    return this.find("SmallHome").getParent().getTransform().getWorldTransform().multiplyPoint(at);
  }
}
