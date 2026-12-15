Editing Dialogue and Flavor Text
===============================

You can edit dialogue and flavor text here without changing any code.
Changes are loaded when the game runs (no rebuild needed).

DIALOGUE (content/dialogue/)
----------------------------
Suburban neighbors have individual or paired files. Allston.txt groups the nine city encounters by district.
Scenes are marked with: === SCENE_NAME ===
Use UNLOCKS: Song title to award a song when this conversation finishes.
Use scene keys or city district keys from scenes.js for locations.
Format: Speaker: Their line of dialogue

Example:
  === PLAZA ===
  Maya: Hey, nice to see you!
  UNLOCKS: First Song
  Player: Thanks!

  === FOREST_SUBURBAN ===
  Maya: So, what brings you here?

FLAVOR TEXT (content/flavor/)
-----------------------------
Each file groups related descriptions (e.g. grumby.txt, donut.txt).
Each entry: === ID ===
Then: NAME: Display name
Optional: ITEM: Item the player gets from this object
Then write paragraphs. Separate paragraphs with blank lines. Activities can show several paragraphs together.

Example:
  === GRUMBY_SHELF ===
  NAME: Store Shelf
  ITEM: Snack

  A sturdy wooden shelf lined with products. Price tags hang from the front.

  This shelf holds convenience store essentials. Popular items are at eye level.

See content/IDS.md for a list of all IDs and where they appear.

STORY AND REPEAT VISITS
-----------------------
Edit the opening conversation and UNLOCKS line together. The same title goes
to both the music player and the compilation. Keep Plaza Finale reserved
for the show. Use {song} for the current title and {count} for the number
of contributions. Maya.txt contains a complete example.

Optional headings go on their own lines inside a scene. Follow each with
one or more Speaker lines. The first visit uses the unmarked lines.

[REPEAT]       Returning during the day, or any time without a night block
[NIGHT]        Returning between sunset and sunrise
[AFTER]        Returning after the show
[AFTER_FIRST]  First meeting after the show, still awards the song
[SOLVED]       Returning after solving the mansion puzzle

Solved and after-show replies take priority over time of day. If a neighbor
doesn't have a repeat block, adventure-story.js supplies a short reply.
Use a fresh browser profile to check a first visit without losing your save.

Edit the radio and subway clues in flavor/signals.txt. Their answers and
souvenirs live in world/side-stories.js. The mansion clues, piano, ring toss
and stage performance live in story-activities.js.

EDITING TIPS
------------
Keep existing === IDs/scene names ===, filenames and metadata keys intact.
UNLOCKS titles are also keys in music/catalog.json; renaming one requires
updating that catalog so the recording can still play. Ordinary spoken lines
and flavor paragraphs can be edited freely. Existing .txt files need only a
page reload; use a hard refresh if the browser shows cached text.

Adding a new .txt file also requires registering it in content-loader.js.
Before publishing, run npm run check to refresh the generated network-failure
copy in content/dialogue-fallback.js and the versioned imports. Never edit
the generated copy directly.
Run npm test to check content parsing and the dialogue location references.
