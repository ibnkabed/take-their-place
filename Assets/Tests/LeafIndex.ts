import { scenariosIndex } from "Leaf.lspkg/Scenarios/decorator/ScenarioIndexDecorator";
import { ScenarioMetadata } from "Leaf.lspkg/Scenarios/scenario/ScenarioMetadata";
import { MeasureScenario } from "./MeasureScenario";
import { VisitScenario } from "./VisitScenario";
import { WholeHomeScenario } from "./WholeHomeScenario";

@component
export class LeafIndex extends BaseScriptComponent {
  @scenariosIndex
  static readonly scenarios: ScenarioMetadata[] = [
    ...["dinner", "photos", "tea", "tv", "family", "hall", "living", "omar", "nina", "grace", "karl", "rosa", "ivan"].map((room) => ({
      id: room,
      typename: VisitScenario.getTypeName() as ScenarioMetadata["typename"],
      parameters: { room: room, reach: "no" },
    })),
    ...["tv", "family", "hall"].map((room) => ({
      id: "reach_" + room,
      typename: VisitScenario.getTypeName() as ScenarioMetadata["typename"],
      parameters: { room: room, reach: "yes" },
    })),
    ...["dinner", "photos", "tea straight", "tea slow", "tea round", "tv", "family", "hall", "living"].map((what) => ({
      id: "measure_" + what.replace(" ", "_"),
      typename: MeasureScenario.getTypeName() as ScenarioMetadata["typename"],
      parameters: { room: what.split(" ")[0], only: what.split(" ")[1] || "" },
    })),
    { id: "whole_home", typename: WholeHomeScenario.getTypeName() as ScenarioMetadata["typename"] },
  ];
}
