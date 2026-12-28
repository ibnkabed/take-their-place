import { expect } from "Leaf.lspkg/Utils/common/Expect";
import { waitUntil } from "Leaf.lspkg/Utils/common/Utils";
import { Wearer } from "./Wearer";

/** One whole visit to each room, as a wearer lives it: what is lost, what helps, and back to the small home. */
export type Visit = (w: Wearer) => Promise<void>;

export async function enter(w: Wearer, room: number): Promise<void> {
  await w.look(0, -10, -62);
  await w.pinch("Room" + room);
  await waitUntil(() => !w.find("SmallHome").enabled, 5000, () => "the small home is still there");
  w.heard = [];
}

const NAMES = /stroke|macular|parkinson|hearing loss|aphasia|dementia|glaucoma|what helps/i;

/** The name of the condition, then what helps, then the way back, and the room is lit. */
async function goBack(w: Wearer, room: number, helps: string): Promise<void> {
  await w.reads("it may be like this", 15);
  const isTold = (said: string) => said.includes("it may be like this");
  await waitUntil(() => w.heard.some(isTold), 1000, () => "the words were not written down: " + w.heard.join(" / "));
  const told = w.heard.findIndex(isTold);
  expect(told, "words before the condition is named").toBeGreaterThan(0);
  expect(w.heard.slice(0, told).filter((said) => NAMES.test(said)).join(" / "), "named before it was lived").toBe("");
  await w.reads(helps, 15);
  await w.choose("Back to the house");
  await waitUntil(() => w.find("SmallHome").enabled, 5000, () => "the small home did not come back");
  await w.wait(1);
  const wall = w.color(w.part(w.find("Room" + room), "Back"));
  expect(wall.x, "the visited room is lit").toBeGreaterThan(wall.z);
}

const dinner: Visit = async (w) => {
  await enter(w, 1);
  await w.look(0, -32, -55);
  await w.reads("Dinner's ready");
  await w.wait(1);
  const foods = w.find("Plate").children.filter((c) => /\d$/.test(c.name));
  expect(foods.length, "foods on the plate").toBe(8);
  const left = foods.filter((f) => w.place(f).x < -1), right = foods.filter((f) => w.place(f).x > 1);
  expect(left.filter((f) => f.enabled).length, "foods seen on the left").toBe(0);
  expect(right.filter((f) => f.enabled).length, "foods seen on the right").toBe(right.length);
  for (const food of right) await w.pinch("Bite" + /\d$/.exec(food.name)![0]);
  await w.choose("I've finished");
  await w.reads("left half of it");
  await w.reads("Take the rim");
  // Out from the middle, then half a turn around it.
  await w.carry("Rim", 4, (k) => {
    const r = Math.min(1, k * 5) * 11, a = Math.max(0, k - 0.2) * 1.25 * Math.PI;
    return new vec3(Math.cos(a) * r, 0, -Math.sin(a) * r);
  });
  expect(left.filter((f) => f.enabled).length, "foods found by turning the plate").toBeGreaterThan(2);
  await goBack(w, 1, "Turn the plate");
};

const photos: Visit = async (w) => {
  await enter(w, 2);
  const nora = w.find("Nora"), gone = w.part(nora, "Gone"), aunt = w.part(w.find("Aunt"), "Gone");
  await w.reads("red scarf");
  await w.look(-11.5, -18, -112);
  await w.wait(1);
  expect(w.shown(gone), "Nora's face is lost when looked at").toBeGreaterThan(0.9);
  expect(w.shown(aunt), "the aunt's face is lost while looking at Nora").toBeLessThan(0.1);
  await w.reads("Look just beside");
  await w.wait(4);
  await w.look(1, -18, -112);
  await w.reads("Your daughter, Nora");
  expect(w.shown(gone), "Nora's face is lost when looking beside it").toBeLessThan(0.1);
  await w.look(0, -20, -68);
  await goBack(w, 2, "Say your name");
};

const tea: Visit = async (w) => {
  await enter(w, 3);
  await w.look(0, -24, -64);
  await w.reads("cup of tea");
  const across = (k: number) => new vec3(-17 * k, 0, -16 * k);
  expect(w.find("Puddle").enabled, "tea spilt before the cup is lifted").toBe(false);
  await w.carry("Grip", 3, across);
  expect(w.find("Puddle").enabled, "tea spilt by the shaking hand").toBe(true);
  await w.reads("only tea");
  await w.reads("two handles");
  await w.carry("SteadyGrip", 3, across);
  expect(w.find("Puddle").enabled, "tea spilt from the cup with two handles").toBe(false);
  await w.reads("Lovely");
  await goBack(w, 3, "two handles, not too full");
};

const tv: Visit = async (w) => {
  await enter(w, 4);
  await w.look(-37, -22, -128);
  await w.reads("Turn the TV down", 15);
  await w.wait(2);
  expect(w.line().includes("Turn the TV down"), "facing her is not enough while the TV is loud").toBe(true);
  await w.look(20, -18, -100);
  await w.pinch("Volume");
  await w.look(20, -18, -100);
  await w.wait(1.5);
  expect(w.line().includes("Turn the TV down"), "a quiet TV is not enough while looking away").toBe(true);
  await w.look(-37, -22, -128);
  await w.reads("I read my story");
  await goBack(w, 4, "Face them, then speak");
};

const family: Visit = async (w) => {
  await enter(w, 5);
  await w.look(0, -12, -80);
  await w.reads("blenter the sorvel");
  expect(w.canTouch("Card"), "the card can be touched while they are talking").toBe(false);
  await w.reads("Pinch the card", 15);
  await w.pinch("Card");
  await w.reads("Cup of tea, Mum?");
  await w.choose("Yes");
  await w.reads("Tea it is");
  await goBack(w, 5, "One person speaks");
};

const hall: Visit = async (w) => {
  await enter(w, 6);
  await w.look(0, -40, -150);
  await w.reads("Lunch is ready");
  const hole = w.find("Hole"), rug = w.part(w.find("Way"), "Rug");
  await w.choose("Walk to the door");
  await w.reads("Why have you stopped");
  expect(hole.enabled && !rug.enabled, "a hole is seen, and no rug").toBe(true);
  await w.reads("Point at it");
  await w.pinch("Dark");
  await w.reads("only a rug");
  expect(rug.enabled && !hole.enabled, "a rug is seen, and no hole").toBe(true);
  await w.look(0, -40, -150);
  await w.choose("Walk to the door");
  await goBack(w, 6, "Take up dark rugs");
};

const living: Visit = async (w) => {
  await enter(w, 7);
  await w.look(0, -22, -100);
  await w.reads("see my ball");
  await w.wait(1);
  const room = w.find("Living");
  const toy = w.part(w.part(room, "Ball"), "Look"), noah = w.part(w.part(room, "Noah"), "Look");
  expect(w.shown(toy), "the ball at the side").toBeLessThan(0.05);
  expect(w.shown(noah), "the child at the side").toBeLessThan(0.05);
  await w.reads("to the left");
  await w.look(-46, -60, -220);
  await w.reads("There it is");
  expect(w.shown(toy), "the ball when the head turns to it").toBeGreaterThan(0.9);
  expect(w.shown(noah), "the child while looking at the ball").toBeLessThan(0.05);
  await w.reads("to the right");
  await w.look(42, -55, -205);
  await w.reads("Didn't you see me");
  expect(w.shown(noah), "the child when the head turns to him").toBeGreaterThan(0.9);
  await w.look(0, -22, -100);
  await w.reads("the whole time");
  await w.wait(4);
  expect(Math.min(w.shown(toy), w.shown(noah)), "both, looking ahead, once the sides are back").toBeGreaterThan(0.9);
  await goBack(w, 7, "Keep the floor clear");
};

export const VISITS: { [name: string]: Visit } = { dinner, photos, tea, tv, family, hall, living };
