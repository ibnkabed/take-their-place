<p align="center"><img src="docs/home.png" width="480" alt="A small two-storey house with seven rooms, standing in a real living room. Above it: Someone lives in every room. Pinch one to take their place."></p>

# Take Their Place

**Seven illnesses that live in ordinary homes. Sit where the patient sits, and let it happen to you.**

A Lens for SPECS, Snap's AR glasses. For families, friends, classmates and colleagues of someone who is ill.

As a child I asked my mother what it is like for a person who cannot see or hear. She told me to close my eyes, block my ears, and live like that for five minutes. It was very hard, and from that day I was gentler with people who live that way. This Lens is those five minutes, for seven conditions.

## What happens

A small house rises in front of you. Pinch a room, and its table, its photos or its people come around you at real size. Something ordinary goes wrong **for you**, before anyone explains why. Then you make one small change that helps.

| Room | It may be like this | What helps |
|---|---|---|
| Dinner table · stroke | You finish your plate. Half of it is still there | Turn the plate, something bright at its left edge |
| Photo wall · macular degeneration | Each face you look straight at disappears | Say your name, give them time to look beside you |
| Sitting room · Parkinson's | You carry tea to a guest, and it spills | A cup with two handles, not too full |
| In front of the TV · hearing loss | Your granddaughter's words are lost | TV down, face them, then speak |
| Family · aphasia | They talk to you, and the words mean nothing | One person, short sentences, a picture |
| Hallway · dementia | There is a hole in the floor | Take up dark rugs, one plain floor |
| Living room · glaucoma | The carpet looks empty. It is not | Keep the floor clear, say you are there |

| | | |
|---|---|---|
| ![An empty plate](docs/dinner-empty.png) | ![The plate turned, the missing half of the meal is there](docs/dinner-found.png) | ![The face looked at is gone, the others are not](docs/photos.png) |
| ![Tea served in a cup with two handles](docs/tea.png) | ![A granddaughter talking beside the TV](docs/tv.png) | ![A family and a picture card of tea](docs/family.png) |

After the seventh room, one question: *Who near you lives like this? What will you do for them?*

## Why glasses

What is missing depends on where **your own head** is turned: turn it, and the gap on the plate moves; look at a face, and that face goes. The cup shakes in **your own hand**. On a screen you would be watching it happen to someone else.

## Does it do what it says?

- **271 of 271.** In 96 poses over the seven rooms, everything that should be missing was missing and everything that should be there was there. The right answers were [written before measuring](measure/expected.py). A picture or a film, which cannot follow your head, is right in 192 of 271 at its best (70.8%). Run `python measure/score.py` to see the count again.
- **Seventeen automatic tests** (LEAF, in [`Assets/Tests`](Assets/Tests)) play every room from beginning to end, the whole house in one go, three rooms with a simulated arm that must really reach, and six invented visitors who do it wrong: one does nothing, one turns around, one puts the cup down halfway.
- Every medical line has its source, or says it has none: [SOURCES.md](SOURCES.md).

**What this does not prove.** All of it ran in Lens Studio's preview with a simulated head and hand. It was never worn on real glasses, and no patient or family has tried it. The number says the Lens does what it should. It is not a medical measurement, and a simulation is not the illness. The glasses give the direction of the head, not of the eyes, so the head stands in for them.

## Try it

1. Install [Lens Studio](https://ar.snap.com/download) 5.25 or later and [Git LFS](https://git-lfs.com), then clone this repository.
2. Open `TakeTheirPlace.esproj`. The Lens starts in the preview.
3. In Interactive Preview a click is a pinch, W A S D moves, and dragging with the right button turns your head. Turn the sound on.

## How it was made

New for this challenge: nothing here existed before it. Planned with Devpost's `plan-lens` skill, which interviewed me and wrote [`devpost/design-brief.md`](devpost/design-brief.md), then built by a coding agent through Snap's CLAD and the Lens Studio MCP.

- [`Assets/Scripts`](Assets/Scripts): one file for each room, and `SmallHome.ts` for the house.
- [`measure`](measure): the poses, the right answers and the count.
- [`sound`](sound): how the voices and sounds were made.

People, names, voices and photos are all invented. The voices were made with Kokoro (Apache-2.0), the photos with an image model on my own computer, and some small sounds with Snap's sound tool. The food and the teapot were generated inside Lens Studio. The packages and the project template are Snap's.

[MIT licence](LICENSE) for what was written here. Snap's packages and Devpost's skill keep their own terms.
