// story.js — every spoken line and scrap of narration in the game,
// kept apart from the machinery so the words can be read like a
// script. A conversation is a list of steps; a step is either a
// line ({ who, text }), a flag effect ({ fx: 'name' }), or a fork
// ({ choice: [ { label, steps: [...] }, ... ] }). The engine knows
// what each fx name does; the words never touch the canvas.

export const INTRO = [
  { who: 'Gullrock', text: 'Dusk, and the lamp is dark. It has never once been dark.' },
  { who: 'Wren', text: 'The mail boat comes at full dark, and she steers by my light.' },
  { who: 'Wren', text: 'Oil, a flame, and twenty minutes. I have… some of those things.' },
];

export const LINES = {
  featherPickup: [
    { who: 'Wren', text: 'A gull feather, white as a page. Marta swears a feather in the pocket is luck that fits anywhere.' },
  ],
  fishPickup: [
    { who: 'Wren', text: 'A fine fish, still cold from the sea. Supper — or diplomacy.' },
  ],
  crateEmpty: [
    { who: 'Wren', text: 'Salt, rope, and one heroic spider. Nothing else left in the crate.' },
  ],
  keyPickup: [
    { who: 'Wren', text: 'The brass cottage key. He was sitting on it like it was an egg with ambitions.' },
  ],
  doorLocked: [
    { who: 'Wren', text: 'Locked. Marta locks up against the weather, the dark, and — her words — "cheek".' },
  ],
  doorWrongItem: [
    { who: 'Wren', text: 'That will not open a door. Doors are traditionalists: they want a key.' },
  ],
  oilPickup: [
    { who: 'Wren', text: 'Lamp oil, the good clear kind. The lamp drinks this by the pint and asks for more.' },
  ],
  stairsFirst: [
    { who: 'Wren', text: 'Up we go. One hundred and twelve steps, and every one of them knows my name.' },
  ],
  lampNeedsOil: [
    { who: 'Wren', text: 'Strike a match at a dry lamp and I will have a lit match and a dark island. Oil first.' },
  ],
  lampNoOilYet: [
    { who: 'Wren', text: 'The reservoir is bone dry. The oil can lives in the cottage, on the shelf, where it always lives.' },
  ],
  lampOilInHand: [
    { who: 'Wren', text: 'Bone dry — but the oil can is already in my satchel, heavy as a promise. Pour it in: take the can in hand and use it on the lamp.' },
  ],
  lampFilled: [
    { who: 'Wren', text: 'Filled to the brim and smelling of storms weathered. Now — a flame.' },
  ],
  lampAlreadyFull: [
    { who: 'Wren', text: 'Full already. Any more and the lamp would be swimming, not shining.' },
  ],
  lampWrongItem: [
    { who: 'Wren', text: 'No. The lamp is particular: oil, then fire, in that order, like a recipe.' },
  ],
  lampDark: [
    { who: 'Wren', text: 'The great lamp, cold as a church in January. The lens is watching me. I can tell.' },
  ],
  sea: [
    { who: 'Wren', text: 'The sea is doing its evening trick: pretending to be calm.' },
  ],
  tower: [
    { who: 'Wren', text: 'Forty feet of stubborn stone. My grandfather built her; the gulls have been renovating ever since.' },
  ],
  boatFar: [
    { who: 'Wren', text: 'There — the mail boat, a smudge with a schedule. She is trusting me to be a lighthouse.' },
  ],
  genericWrong: [
    { who: 'Wren', text: 'That does not belong there. Even on Gullrock, things have their places.' },
  ],
};

export const TALKS = {
  // First chat with the gull. Sets talkedToGull so the bird, and
  // later Marta, remember the introduction.
  gullFirst: [
    { who: 'Wren', text: 'Evening, Captain. Lovely rock. Anything under you I should know about?' },
    { fx: 'gullCry' },
    { who: 'The Gull', text: 'Kee-ow! (Which is gull for: everything on this rock is mine.)' },
    { who: 'Wren', text: 'He is sitting on something brass and shiny, and he looks… peckish.' },
    { fx: 'markGullMet' },
    {
      choice: [
        {
          label: '"Trade you something tasty for it."',
          steps: [
            { who: 'The Gull', text: 'Kee-ow. (A promising opening position.)' },
            { who: 'Wren', text: 'A fish, then. The crate on the jetty usually keeps one for emergencies.' },
          ],
        },
        {
          label: '"Please? The boat is coming."',
          steps: [
            { who: 'The Gull', text: 'Kee-ow! (Sympathy, but no movement. Hunger outranks pity.)' },
            { who: 'Wren', text: 'Diplomacy by fish, then. The jetty crate it is.' },
          ],
        },
      ],
    },
  ],
  gullAgain: [
    { who: 'The Gull', text: 'Kee-ow. (Still hungry. Still brass-adjacent.)' },
    { who: 'Wren', text: 'A fish for the Captain. That is the whole negotiation.' },
  ],
  gullFed: [
    { fx: 'gullCry' },
    { who: 'Wren', text: 'One fish, delivered. He gulps like the tide coming in — and hops clean off the rock.' },
    { who: 'The Gull', text: 'Kee… ow. (Burp. The brass thing is yours. Tell Marta the Captain sends regards.)' },
    { fx: 'feedGull' },
  ],
  gullWrongFood: [
    { who: 'The Gull', text: 'Kee-ow?! (He inspects the offering and files a formal complaint.)' },
    { who: 'Wren', text: 'Not fish-shaped enough. The Captain dines on fish alone.' },
  ],
  gullAfter: [
    { who: 'The Gull', text: 'Kee-ow. (Full, friendly, and entirely without further brass.)' },
    { who: 'Wren', text: 'We are colleagues now. He supervises; I keep the light.' },
  ],
  rockGuarded: [
    { who: 'Wren', text: 'Something brass glints under the Captain. He is not moving for charm alone.' },
  ],
  // Marta, met on entering. She sends Wren after a luck charm if
  // the feather is missing; that branch ends the talk at once.
  martaNoFeather: [
    { who: 'Marta', text: 'Wren, child, the lamp— I saw it dark from the window and my heart went over like a bucket.' },
    { who: 'Wren', text: 'I need the matches, Marta. The boat is already a smudge on the water.' },
    { who: 'Marta', text: 'And you shall have them — but not bare-handed into a dark tower, not on my watch.' },
    { who: 'Marta', text: 'Find me a luck charm first. A white feather is best; the shore keeps one for them that looks.' },
    { who: 'Wren', text: 'Superstition, Marta.' },
    { who: 'Marta', text: 'Forty years that light never failed. Superstition is just experience wearing a shawl. Go on, now.' },
    { fx: 'markMartaMet' },
  ],
  martaHasFeather: [
    { who: 'Marta', text: 'Well? Did the shore provide, or are we trusting to your good looks?' },
    { fx: 'giveMatches' },
  ],
  // First meeting when Wren already carries the feather. The
  // gullRemark step is spliced in by the engine only when the
  // gull has been fed — Marta keeps track of the Captain too.
  martaFeather: [
    { who: 'Marta', text: 'Wren, child, the lamp— I saw it dark from the window and my heart went over like a bucket.' },
    { who: 'Wren', text: 'Matches, Marta, quick as you like. And look — I come with luck already in my pocket.' },
    { who: 'Marta', text: 'A white feather! Oh, well carried. The old keeper would not climb those stairs without one.' },
    { id: 'gullRemark' },
    { fx: 'giveMatches' },
  ],
  gullRemark: [
    { who: 'Marta', text: 'And fed the Captain, I hear — he has been singing about it through the window this past hour.' },
    { who: 'Wren', text: 'He guards your key like a dragon, Marta.' },
    { who: 'Marta', text: 'He guards everything like a dragon. It is why I never worry about burglars, only birthdays.' },
  ],
  matchesGiven: [
    { who: 'Marta', text: 'Here — the matches, dry as sermons. Mind you fill her with oil before you strike, mind.' },
    { who: 'Wren', text: 'Oil first, then fire. You have only told me nine hundred times.' },
    { who: 'Marta', text: 'Nine hundred and one, and the one time it matters is tonight. Up with you.' },
    { fx: 'markMatchesGiven' },
  ],
  martaAgain: [
    { who: 'Marta', text: 'Oil on the shelf, matches in your pocket, light at the top of the stairs. The boat does the rest.' },
    { who: 'Wren', text: 'And you?' },
    { who: 'Marta', text: 'I shall watch from the window, and put the kettle on for the postman. Off you go.' },
  ],
  stove: [
    { who: 'Wren', text: 'The stove ticks with heat. Marta could coax a fire out of two wet sticks and a rumour.' },
  ],
  shelf: [
    { who: 'Wren', text: 'Tea, twine, a Bible, three jars of something pickled past identification. A keeper\'s library.' },
  ],
};
