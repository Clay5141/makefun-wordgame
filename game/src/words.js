// Word Bones word bank: every entry is a common English word plus a one-line
// clue. The skeleton is the word with its vowels (A E I O U) stolen; Y stays,
// because Y is a consonant here. Words are 5-8 letters so the skeleton always
// keeps at least two bones.
export const WORDS = [
  { word: 'STRAWBERRY', clue: 'A red fruit with seeds on the outside' },
  { word: 'ELEPHANT', clue: 'The largest land animal, with a trunk' },
  { word: 'GUITAR', clue: 'Six-string instrument you strum' },
  { word: 'PYRAMID', clue: 'A tomb with a square base in Egypt' },
  { word: 'VOLCANO', clue: 'A mountain that can erupt lava' },
  { word: 'RAINBOW', clue: 'Colours arched across the sky after rain' },
  { word: 'BUTTERFLY', clue: 'A caterpillar grows up into this' },
  { word: 'CHOCOLATE', clue: 'Sweet brown treat made from cocoa' },
  { word: 'HOSPITAL', clue: 'Where doctors treat the sick' },
  { word: 'MOUNTAIN', clue: 'A very tall natural rise of land' },
  { word: 'KEYBOARD', clue: 'You type on it to write on a computer' },
  { word: 'UMBRELLA', clue: 'It keeps the rain off your head' },
  { word: 'CROCODILE', clue: 'A long-jawed river reptile' },
  { word: 'TELESCOPE', clue: 'It brings distant stars closer' },
  { word: 'BACKPACK', clue: 'A bag you carry on your shoulders' },
  { word: 'FIREWORKS', clue: 'Exploding lights in the night sky' },
  { word: 'SANDWICH', clue: 'Filling held between two slices of bread' },
  { word: 'HELICOPTER', clue: 'It flies with spinning blades on top' },
  { word: 'PENGUIN', clue: 'A flightless bird that waddles on ice' },
  { word: 'LIBRARY', clue: 'A quiet building full of books to borrow' },
  { word: 'TORNADO', clue: 'A spinning funnel of wind' },
  { word: 'CANDLE', clue: 'Wax and a wick that gives light' },
  { word: 'BRIDGE', clue: 'It carries a road across water' },
  { word: 'CASTLE', clue: 'A stone fortress with towers' },
  { word: 'DOLPHIN', clue: 'A clever sea mammal that leaps in waves' },
  { word: 'LANTERN', clue: 'A portable lamp with a handle' },
  { word: 'MAGNET', clue: 'It pulls iron towards itself' },
  { word: 'OCTOPUS', clue: 'An eight-armed sea creature' },
  { word: 'PIANO', clue: 'A big instrument with black and white keys' },
  { word: 'ROCKET', clue: 'It blasts off into space' },
  { word: 'SNOWMAN', clue: 'Built from snow, with a carrot nose' },
  { word: 'TIGER', clue: 'A striped big cat' },
  { word: 'VIOLIN', clue: 'Played with a bow under the chin' },
  { word: 'WIZARD', clue: 'A magic worker with a wand' },
  { word: 'ZEBRA', clue: 'A horse in black and white stripes' },
  { word: 'ANCHOR', clue: 'It holds a ship still in the water' },
  { word: 'BALLOON', clue: 'It floats up when you fill it with air' },
  { word: 'CAMERA', clue: 'It takes photographs' },
  { word: 'DESERT', clue: 'A dry place of sand and little rain' },
  { word: 'ENGINE', clue: 'It powers a car or a train' },
  { word: 'FOREST', clue: 'A large area thick with trees' },
  { word: 'GARDEN', clue: 'Where flowers and vegetables grow' },
  { word: 'HARBOUR', clue: 'Where ships shelter from the sea' },
  { word: 'ISLAND', clue: 'Land with water all around it' },
  { word: 'JUNGLE', clue: 'A dense, hot, wild forest' },
  { word: 'KETTLE', clue: 'It boils water for tea' },
  { word: 'LADDER', clue: 'You climb it to reach high places' },
  { word: 'MIRROR', clue: 'It shows your reflection' },
  { word: 'NEEDLE', clue: 'Thin and sharp, for sewing' },
  { word: 'ORANGE', clue: 'A round citrus fruit' },
  { word: 'PILLOW', clue: 'You rest your head on it at night' },
  { word: 'QUILT', clue: 'A warm stitched bed cover' },
  { word: 'RABBIT', clue: 'A long-eared animal that hops' },
  { word: 'SADDLE', clue: 'You sit on it to ride a horse' },
  { word: 'TUNNEL', clue: 'A passage dug through a hill' },
  { word: 'VALLEY', clue: 'Low land between hills' },
  { word: 'WINDOW', clue: 'Glass you look through in a wall' },
  { word: 'YELLOW', clue: 'The colour of the sun and lemons' },
];

const VOWELS = new Set(['A', 'E', 'I', 'O', 'U']);

/** The word with every vowel removed, letters kept in order. */
export function skeletonOf(word) {
  let out = '';
  for (const letter of word) if (!VOWELS.has(letter)) out += letter;
  return out;
}

/** Small seeded RNG (mulberry32) so ?seed= gives the same game every time. */
export function seededRandom(seed) {
  let state = seed >>> 0;
  return function next() {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Pick `count` different words for a game, in a shuffled order fixed by seed. */
export function pickWords(count, seed) {
  const rand = seededRandom(seed);
  const pool = WORDS.slice();
  for (let i = pool.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rand() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool.slice(0, count);
}

/** Words of the same length as `word`, for the shot autopilot's wrong guesses. */
export function sameLengthWords(word, limit) {
  return WORDS.filter((entry) => entry.word.length === word.length && entry.word !== word)
    .slice(0, limit)
    .map((entry) => entry.word);
}
