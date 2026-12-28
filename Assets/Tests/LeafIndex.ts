import { scenariosIndex } from "Leaf.lspkg/Scenarios/decorator/ScenarioIndexDecorator";
import { ScenarioMetadata } from "Leaf.lspkg/Scenarios/scenario/ScenarioMetadata";
import { VisitScenario } from "./VisitScenario";
import { WholeHomeScenario } from "./WholeHomeScenario";

@component
export class LeafIndex extends BaseScriptComponent {
  @scenariosIndex
  static readonly scenarios: ScenarioMetadata[] = [
    ...["dinner", "photos", "tea", "tv", "family", "hall", "living"].map((room) => ({
      id: room,
      typename: VisitScenario.getTypeName() as ScenarioMetadata["typename"],
      parameters: { room: room, reach: "no" },
    })),
    ...["tv", "family", "hall"].map((room) => ({
      id: "reach_" + room,
      typename: VisitScenario.getTypeName() as ScenarioMetadata["typename"],
      parameters: { room: room, reach: "yes" },
    })),
    { id: "whole_home", typename: WholeHomeScenario.getTypeName() as ScenarioMetadata["typename"] },
  ];
}
