import { Button } from "UIKit.lspkg/Scripts/Components/Button/Button";
import { addContentToElement } from "UIKit.lspkg/Scripts/Components/Content/ElementContentFactory";
import { Sound, SoundName } from "./Sound";
import { createChildSceneObjectWithParentLayer } from "UIKit.lspkg/Scripts/Utility/SceneUtilities";

/** How long the wearer may do nothing before they are told again, in seconds. */
const PATIENCE = 14;

/** The only words in the air: one line of speech or one short note, and at most one button. */
export class WordsUI {
  private host: SceneObject;
  private line: Text;
  private who: Text;
  private button: SceneObject | null = null;
  private buttons = new Map<string, { object: SceneObject; press: () => void }>();

  private again: (() => void) | null = null;
  private idle = 0;
  private way: SceneObject | null = null;
  private at = vec3.zero();

  /** onLeave: the wearer wants out before the scene is over. */
  constructor(private root: SceneObject, private sound: Sound, private onLeave: () => void) {
    this.host = createChildSceneObjectWithParentLayer("Words", root);
    this.who = this.text("Speaker", 36, new vec4(1, 0.8, 0.45, 1), 3);
    this.line = this.text("Line", 46, new vec4(1, 1, 1, 1), 0);
    this.who.verticalAlignment = VerticalAlignment.Center;
    this.line.verticalAlignment = VerticalAlignment.Center;
  }

  /** at: from the wearer's eyes. The words turn to face them. */
  place(at: vec3): void {
    const t = this.host.getTransform();
    t.setLocalPosition(at);
    t.setLocalRotation(quat.lookAt(at.uniformScale(-1).normalize(), vec3.up()));
    this.at = at;
  }

  tick(dt: number): void {
    if (!this.again) return;
    this.idle += dt;
    if (this.idle < PATIENCE) return;
    print("WORDS again");
    this.again();
  }

  /** The wearer is doing something: no need to tell them again yet. */
  busy(): void {
    this.idle = 0;
  }

  /** Says what the wearer can do now, and says it again if nothing happens. Whoever is told twice is also shown a way out. */
  ask(who: string, line: string, voice: SoundName, from?: vec3, out = true): void {
    this.say(who, line, voice, from);
    this.again = () => {
      this.idle = 0;
      this.sound.speak(voice, from);
      if (out) this.showWay(true);
    };
  }

  /** The same words are seen and heard, from where the speaker stands. With no voice they are only seen. */
  say(who: string, line: string, voice: SoundName | null, from?: vec3): void {
    this.settle();
    if (voice) this.sound.speak(voice, from);
    this.who.text = who;
    this.line.text = line;
    print("WORDS " + (who ? who + ": " : "") + line.replace(/\n/g, " "));
  }

  private settle(): void {
    this.again = null;
    this.idle = 0;
    this.showWay(false);
  }

  private showWay(on: boolean): void {
    if (!on) {
      if (this.way) this.way.enabled = false;
      return;
    }
    if (!this.way) this.way = this.make("Leave", 10, () => this.onLeave());
    this.way.enabled = true;
    this.put(this.way, this.at.add(new vec3(0, -6.5, 2)));
  }

  private put(object: SceneObject, at: vec3): void {
    const t = object.getTransform();
    t.setLocalPosition(at);
    t.setLocalRotation(quat.lookAt(at.uniformScale(-1).normalize(), vec3.up()));
  }

  hush(): void {
    this.settle();
    this.sound.quiet();
    this.who.text = "";
    this.line.text = "";
  }

  offer(label: string, at: vec3, width: number, onPress: () => void): void {
    this.withdraw();
    // Each button is made once and hidden after use: destroying one under a hand breaks the interactor.
    let made = this.buttons.get(label);
    if (!made) {
      const object: SceneObject = this.make(label, width, () => {
        if (this.button !== object) return;
        this.withdraw();
        this.buttons.get(label)!.press();
      });
      made = { object: object, press: onPress };
      this.buttons.set(label, made);
    }
    made.press = onPress;
    made.object.enabled = true;
    this.put(made.object, at);
    this.button = made.object;
    print("OFFER " + label);
  }

  private make(label: string, width: number, onPress: () => void): SceneObject {
    const object = createChildSceneObjectWithParentLayer("Choice " + label, this.root);
    const button = object.createComponent(Button.getTypeName()) as Button;
    button.setVariant({ theme: "System3", shape: "Rectangle", style: "Primary" });
    button.size = new vec3(width, 4, 1);
    button.initialize();
    addContentToElement(object, { text: label });
    button.onTriggerUp.add(onPress);
    return object;
  }

  withdraw(): void {
    if (this.button) this.button.enabled = false;
    this.button = null;
  }

  private text(name: string, size: number, color: vec4, y: number): Text {
    const object = createChildSceneObjectWithParentLayer(name, this.host);
    object.getTransform().setLocalPosition(new vec3(0, y, 0));
    const text = object.createComponent("Component.Text") as Text;
    text.text = "";
    text.size = size;
    text.textFill.color = color;
    text.horizontalAlignment = HorizontalAlignment.Center;
    text.worldSpaceRect = Rect.create(-17, 17, -4, 4);
    text.horizontalOverflow = HorizontalOverflow.Wrap;
    // Light letters thin out over a busy room, so they are drawn a little thicker in their own color.
    text.outlineSettings.enabled = true;
    text.outlineSettings.size = 0.06;
    text.outlineSettings.fill.color = color;
    return text;
  }
}
