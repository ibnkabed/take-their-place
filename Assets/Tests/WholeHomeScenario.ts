import { Scenario } from "Leaf.lspkg/Scenarios/scenario/Scenario";
import { expect } from "Leaf.lspkg/Utils/common/Expect";
import { VISITS } from "./Visits";
import { Wearer } from "./Wearer";

/** All seven rooms, one after another. The closing question comes after the last one and not before. */
@component
export class WholeHomeScenario extends Scenario {
  async run(): Promise<void> {
    const w = new Wearer(false);
    await w.reads("Someone lives in every room");
    const rooms = Object.keys(VISITS);
    for (const room of rooms) {
      await VISITS[room](w);
      const last = room === rooms[rooms.length - 1];
      await w.reads(last ? "Who near you lives like this?" : "Someone lives in every room");
    }
    await w.reads("What will you do for them?");
    expect(w.find("SmallHome").enabled, "the lit home stays at the end").toBe(true);
  }
}
