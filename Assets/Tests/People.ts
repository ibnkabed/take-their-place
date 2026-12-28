import { expect } from "Leaf.lspkg/Utils/common/Expect";
import { waitUntil } from "Leaf.lspkg/Utils/common/Utils";
import { Visit, VISITS } from "./Visits";
import { Wearer } from "./Wearer";

/**
 * Invented people who do not do what the scenes expect. This is a simulation: no real person has tried the Lens.
 * Each one gets a Lens that has just started.
 */
const home = (w: Wearer) => waitUntil(() => w.find("SmallHome").enabled && w.said().includes("Someone lives"), 8000, () => "not home again; the words are " + w.said());
const enter = async (w: Wearer, room: number) => {
  await w.look(0, -10, -62);
  await w.pinch("Room" + room);
  await waitUntil(() => !w.find("SmallHome").enabled, 5000, () => "the small home is still there");
};
const isLit = (w: Wearer, room: number) => {
  const wall = w.color(w.part(w.find("Room" + room), "Back"));
  return wall.x > wall.z;
};

/** Omar, 71, has never worn glasses like these. He waits to be told, leaves, and tries again. */
const omar: Visit = async (w) => {
  await enter(w, 1);
  await w.reads("Pinch the food");
  expect(w.canTouch("Choice Leave"), "a way out before he needs one").toBe(false);
  await waitUntil(() => w.canTouch("Choice Leave"), 20000, () => "no way out for somebody who does nothing");
  await w.choose("Leave");
  await home(w);
  await w.wait(1);
  expect(isLit(w, 1), "a scene left early is lit").toBe(false);
  await VISITS.dinner(w);
};

/** Nina, 15, is in a hurry. She pinches everything before she is asked, and twice. */
const nina: Visit = async (w) => {
  await w.look(0, -10, -62);
  await w.pinch("Room4");
  if (w.canTouch("Room1")) await w.pinch("Room1");
  await waitUntil(() => !w.find("SmallHome").enabled, 5000, () => "the small home is still there");
  expect(w.exists("Dinner"), "two rooms at once").toBe(false);
  await w.look(20, -18, -100);
  for (let i = 0; i < 3; i++) await w.pinch("Volume");
  await w.look(-37, -22, -128);
  await w.reads("I read my story", 25);
  await w.choose("Back to the house");
  await home(w);
};

/** Grace, 52, puts the cup down halfway, and picks it up again. */
const grace: Visit = async (w) => {
  await enter(w, 3);
  await w.look(0, -24, -64);
  await w.carry("Grip", 2, (k) => new vec3(-7 * k, 0, -5 * k));
  await w.wait(1);
  await w.reads("gold saucer");
  await w.carry("Grip", 2, (k) => new vec3(-10 * k, 0, -11 * k));
  await w.reads("only tea");
  await w.reads("two handles");
  await w.carry("SteadyGrip", 3, (k) => new vec3(-17 * k, 0, -16 * k));
  await w.reads("Lovely");
  await w.choose("Back to the house");
  await home(w);
};

/** Karl, 38, turns his chair round before he begins, and looks to the wrong side when he is told left. */
const karl: Visit = async (w) => {
  const before = w.find("SmallHome").getTransform().getWorldPosition();
  await w.look(80, -10, 20);
  await waitUntil(() => w.find("SmallHome").getTransform().getWorldPosition().distance(before) > 40, 6000, () => "the home stayed behind him");
  await enter(w, 7);
  await w.look(0, -22, -100);
  await w.reads("to the left");
  await w.look(42, -55, -205);
  await w.wait(3);
  expect(w.said().includes("to the left"), "still asked for the left").toBe(true);
  await waitUntil(() => w.canTouch("Choice Leave"), 20000, () => "he is not told again");
  await w.look(-46, -60, -220);
  await w.reads("to the right");
  expect(w.canTouch("Choice Leave"), "the way out stays when he is no longer stuck").toBe(false);
  await w.look(42, -55, -205);
  await w.reads("look ahead again");
  await w.wait(4);
  expect(w.said().includes("look ahead again"), "the end waits for him to look ahead").toBe(true);
  await w.look(0, -22, -100);
  await w.reads("the whole time");
  await w.choose("Back to the house");
  await home(w);
};

/** Rosa, 64, visits the same room twice. The second time is as new as the first, and one room is not seven. */
const rosa: Visit = async (w) => {
  await VISITS.hall(w);
  await VISITS.hall(w);
  await home(w);
  expect([1, 2, 3, 4, 5, 6, 7].filter((room) => isLit(w, room)).join(), "lit rooms").toBe("6");
};

/** Ivan, 30, is in a scene when something in it breaks. He must not be left in an empty room. */
const ivan: Visit = async (w) => {
  await enter(w, 4);
  await w.wait(1);
  w.find("Lily").destroy();
  await home(w);
  expect(isLit(w, 4), "a broken scene is lit").toBe(false);
  await VISITS.family(w);
};

export const PEOPLE: { [name: string]: Visit } = { omar, nina, grace, karl, rosa, ivan };
