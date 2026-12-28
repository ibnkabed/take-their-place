---
status: approved
---

# Design brief: Take Their Place

<!-- From the plan-lens interview, answered in Arabic and translated. Values the learner didn't choose are marked (default). Parts he asked the agent to propose are marked (proposed). -->

## Where the idea comes from
As a child, the learner asked his mother what it is like for a person who cannot see or hear. She told him to close his eyes, block his ears, and live like that for five minutes. He covered his eyes with his hands and put his thumbs over his ears. It was very hard. He came out of it thankful, and from then on he was gentler with people who live that way, and helped them where he could.

This Lens is those five minutes, for seven conditions found in ordinary homes.

## The one spatial moment
You are sitting where the patient always sits, with what they spend their time on in front of you and something from their day in your hand. An ordinary thing goes wrong for you before anyone explains why. Then you make one small change that helps.

The example the build is judged against (proposed; the people are invented): Samuel is 74 and hard of hearing. He is in his chair, the TV on, the remote in his hand. His granddaughter Lily tells him about her day at school, and the TV swallows half her words. You turn the TV down, turn to face her, and hear the whole sentence.

## Why it belongs on glasses
- Uses: shares your view, draws in the world, leaves your body free.
- Why it's better than the phone or laptop version: what is missing depends on where your own head is turned, and the thing that goes wrong is at real size in front of you, in your own hand. On a screen you would watch it happen to someone else.

## Product or overlay
- Type: product. Everything the Lens changes is virtual: the plate, the photos, the TV, the voices.
- What the real version would sense: nothing about real objects, only head direction and hands.
- Stand-in for the preview: none needed. The chair, TV and remote are virtual and are never recognized from the room.

## Where things live
- Where the user is looking during the main task: at the table in front of them, or at the person or wall just beyond it. They stay in one place.
- The small home (proposed): on the table in front of the user, about 65 cm away and a little below eye level, 35 cm wide, two floors, seven rooms (default). It is the way in and out of every scene, and it replaces a menu.
- Each scene: replaces the small home, at real size, 0.6 to 1.6 m away (default).

| Order | Condition | Place | What happens to you | What helps |
|---|---|---|---|---|
| 1 | Stroke, one-sided neglect | Dining table | The food on the left of the plate is missing, and nothing tells you so | Turn the plate |
| 2 | Macular degeneration | Family photo wall | Each face you look straight at disappears | Look just beside it, and say your name |
| 3 | Parkinson's | Sitting room | You pour tea for a guest; the cup shakes and spills | A cup with two handles |
| 4 | Hearing loss | In front of the TV | Your granddaughter's words are lost in the noise | Turn the TV down, face her |
| 5 | Aphasia | Family gathering | The family talks to you and the words make no sense | A short sentence with a gesture or a picture |
| 6 | Dementia | Hallway | A dark rug looks like a hole in the floor | Take the rug up, and keep the floor one plain colour |
| 7 | Glaucoma | Living room | You miss a ball on the carpet and a child coming from the side, and nothing looks missing | Keep the floor clear, and say you are there as you come near. The wearer finds them by turning the head slowly |

## Hands and input
- Choose a room: pinch it. The room is the target, about 8 cm wide or more (default).
- Plate: grab the rim and turn it.
- Tea: grab the cup, then the cup with two handles. One hand carries the scene.
- TV: pinch one large volume button on the remote (default).
- Rug and picture card: pinch to change (default). The hallway comes to the wearer when they pinch "Walk to the door"; they stay seated.
- Photo wall, facing Lily, scanning the room: head direction only.
- Targets are big and highlight when aimed at.
- Voice: none.
- Somebody who does nothing for 14 seconds is told again, and is then shown a small "Leave" button. A scene left early stays dark and can be tried again.

## When things show
- Opening: a child's voice asks "Mum, what is it like to be them?", the small home rises, and a light goes on in each room. One room breathes, so nobody has to choose.
- The small home comes back in front of a wearer who has turned or moved away from it.
- One scene at a time. Nothing names the condition while it is happening.
- Each scene has three beats: it happens to you, what you missed, what helps.
- The name of the condition and one short line about it: show after the user has met the difficulty, hide when the scene ends (default).
- The small home: returns when a scene ends. A visited room stays lit in a warm color (proposed).
- Ending, when all seven rooms are lit: one question, spoken and written (proposed): "Who near you lives like this? What will you do for them?"
- Each speaker is heard from where they stand. If something needs attention out of view: a sound from its direction (default).

## Done criteria
The learner's own test: "If the wearer really senses it, and is really put in the patient's place, that is what I want to see and try." In the preview that means:
1. Pinching a room of the small home puts you in that patient's place, and leaving it brings the home back with that room lit.
2. In every working scene the difficulty happens to you first. No text names or explains it before that.
3. What you miss follows your own head or hand: turning your head moves the gap on the plate, and looking straight at a face makes that face go.
4. In every working scene you can make the one change that helps, and the difference is seen or heard at once.
5. After the last room, the closing question is seen and heard, and the Lens ends there.

Tests (LEAF, `Assets/Tests/`, run in Lens Studio's preview on 2026-12-28; all pass on the final version):
- One test for each room and one for the whole home cover criteria 1 to 4: enter by a pinch, lose what should be lost, nothing names the condition before it is lived, make the change that helps, come back to a lit room.
- `whole_home` visits all seven rooms and covers criterion 5: the closing question comes after the last room and not before.
- `reach_tv`, `reach_family` and `reach_hall` do the same with a whole simulated arm that must really reach what it touches.
- Each room's test was also run on a room broken on purpose, and failed for that reason.
- Six invented people, a simulation and not real users: Omar does nothing and leaves, Nina pinches too early and twice, Grace puts the cup down halfway, Karl turns his chair and looks the wrong way, Rosa visits one room twice, and Ivan is in a scene when it breaks. Each is a test.
- Every spoken line was given to a speech recogniser on the same PC (whisper.cpp, small.en), to check that the words can be made out. Through the loud TV it understood none of Lily's words, and with the TV low, all of them.
- No test: that a person really hears the sounds (only that the app plays them), that a real hand can turn the plate and carry the cup (a simulated hand does), and the learner's own test, that the wearer senses it.

## The number
**271 of 271.** In 96 poses across the seven scenes, everything that should be missing was missing, and everything that should be there was there. The poses and the right answers were written and committed before anything was measured (`measure/expected.py`), and the strips between "gone" and "there" were left out beforehand.

- The simplest alternative is a picture or a film, which cannot follow the wearer. Given its best case, it is right in 192 of 271 (70.8%).
- Where it falls furthest behind: dinner 50%, family 50%, hallway 50%, living room 60%. Where a film would do nearly as well by this count: the photo wall (95.9%, because only one face is lost at a time), the TV (87.5%) and the tea (100%).
- A dinner scene broken on purpose fell to 75.5%, so the count does notice a fault.
- What it is: the state of the running Lens in Lens Studio's preview, with a simulated head and hand. What it is not: a medical measurement, or proof of how it feels on real glasses.

## Out of scope
- Diagnosis, treatment, or advice for patients.
- Recording or recognizing any real person or object.
- Saved progress, accounts, scores.
- Full blindness and deafness, which the learner's story began with: the display only adds light, so it cannot black out the room.

## Risks and open questions
- Seven scenes is more than the one moment this pack recommends. The learner chose all seven. They are built one at a time in the order above, each finished and tested before the next, and only the ones that work are claimed. The video shows three.
- A simulation is not the illness. Research on disability simulations (Nario-Redmond and others, 2017) found they can raise pity and lower the respect people have for what patients can do. So every scene ends with what helps, and the Lens says "it may be like this", never "this is how it feels".
- Each medical description and each kind of help is checked against a medical source before its scene is built, and changed here if the source disagrees.
- The glasses add sound but do not mute the real room, so the hearing scene works only on its own virtual voices.
- The narrow view of the glasses could be mistaken for the glaucoma scene. So the ball and the child stand well inside the view and are still missing, and both can be seen there at the end. Only real glasses can settle whether this is clear.
- Glaucoma follows the direction of the head, not the eyes. How far to the side things go is our approximation.
- Macular degeneration follows the direction of the head, not the eyes.
- Feel unproven: comfort, real hand tracking, real sound in a real room. No SPECS device was used.

## Build notes for CLAD
- Build for SPECS so it runs and can be demonstrated in Lens Studio's preview. No SPECS device is available.
- Use Spectacles Interaction Kit (SIK) and UI Kit for all interactions, so they work with the mouse in Interactive Preview and with LEAF.
- Build any stand-in exactly as described above, and keep it obvious in the scene.
- Use real-world scale in centimeters. Keep content inside the user's view during the main task.
- The display is additive: black renders as transparent. Don't rely on black or very dark content to be seen; keep text light and readable from where the user stands.
- Get the basic flow working first, then add detail.
- Write LEAF scenarios for each done criterion, run them in preview, and report which pass. Say which criteria have no test.
- Don't record, identify, or follow people.

## After the build: judge it
This part is for you, after CLAD finishes.

1. **Does it work?** Ask your agent which LEAF tests passed and which done criteria have no test.
2. **Walk around it.** Open the preview in Interactive Preview. Use WASD to move, Q and E to go down and up, and right-drag (or hold Shift) to look around. Clicking acts as a pinch. Stand where a user would and look at the task.
3. **Ask the three questions.**
   - Does it use what I'm looking at?
   - Does it put something in my space, where it belongs?
   - Does it free my hands or let me keep my eyes up?
   - Would it be just as good on a phone? If so, what would make it need the glasses?
4. **Check comfort.**
   - Everything I need is in view while I do the task. Nothing sits at the edges, behind me, or stuck to my face.
   - Every control is within reach of someone standing there.
   - Text reads easily from where I stand. No dark UI disappearing.
   - Things show when needed and get out of the way.
5. **Label what you know.** Write "logic proven" next to anything the tests and preview show working, and "feel unproven" next to anything only real glasses could tell you (comfort over time, real hand tracking, real recognition).
6. **Fix with design notes, not code.** Tell your agent what to change in design terms, for example: "Move the step card 15 cm lower and next to the pan. Make the Next button twice as big. Re-run the tests." If a fix takes under a minute, like nudging a panel, do it yourself in the scene.
7. **Submit.** Record a video under 3 minutes of your Lens in the preview, public on YouTube. Make your repo public with your Lens Studio project and this `devpost/` folder. Details are on the hackathon site: https://learn-specs.devpost.com/resources
