import { Scenario } from "Leaf.lspkg/Scenarios/scenario/Scenario";
import { ScenarioConfig } from "Leaf.lspkg/Scenarios/scenario/ScenarioConfig";
import { VISITS } from "./Visits";
import { Wearer } from "./Wearer";

/** One visit to one room. With reach "yes", a whole arm must get to everything it touches. */
@component
export class VisitScenario extends Scenario {
  async run(config?: ScenarioConfig): Promise<void> {
    const w = new Wearer(config!.getOrThrow("reach") === "yes");
    await w.reads("Someone lives in every room");
    await VISITS[config!.getOrThrow("room")](w);
    await w.reads("Someone lives in every room");
  }
}
