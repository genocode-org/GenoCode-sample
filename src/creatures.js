// The creatures the samples offer: short ones, written for this sample. Each is a text file of
// GenoCode in src/creatures. Adding "?raw" makes Vite import a file as a string of text.
//
// @genocode/core comes with much bigger creatures too. To try one, import it the same way:
//   import twirla from "@genocode/core/creatures/Twirla.genie?raw";

import snowman from "./creatures/Snowman.genie?raw";
import flower from "./creatures/Flower.genie?raw";
import caterpillar from "./creatures/Caterpillar.genie?raw";
import sprout from "./creatures/Sprout.genie?raw";
import clover from "./creatures/Clover.genie?raw";
import pulse from "./creatures/Pulse.genie?raw";
import garden from "./kits/Garden.genie?raw";

export const creatures = [
  { name: "Snowman", code: snowman },
  { name: "Flower", code: flower },
  { name: "Caterpillar", code: caterpillar },
];

// Step 6's creatures, which use the Garden kit, and the kit's text by its name.
export const kitCreatures = [
  { name: "Sprout", code: sprout },
  { name: "Clover", code: clover },
];
export const kits = { Garden: garden };

// Step 7's creature, which moves with music.
export const musicCreature = { name: "Pulse", code: pulse };
