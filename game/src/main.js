// Word Bones bootstrap: wires keyboard + mouse to the game, and stages the
// screenshot scenes (?shot=start|play|end&seed=1) by playing real guesses.
import { eraseLetter, giveUpRound, newGame, submitGuess, typeLetter, currentAnswer } from './game.js';
import { sameLengthWords } from './words.js';
import { buildKeyboard, renderEnd, renderPlay, renderTitle, showScreen } from './ui.js';

const BEST_KEY = 'word-bones-best';
const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed') ?? '1') || 1;
const shot = params.get('shot') ?? '';

let game = newGame(seed);
let best = Number(localStorage.getItem(BEST_KEY) ?? '0') || 0;

function saveBest() {
  if (game.score > best) {
    best = game.score;
    localStorage.setItem(BEST_KEY, String(best));
  }
}

function refresh() {
  if (game.over) {
    saveBest();
    renderEnd(game, best);
  } else {
    renderPlay(game);
  }
}

function handleKey(value) {
  if (game.over) return;
  if (value === 'ENTER') {
    const outcome = submitGuess(game);
    if (outcome === 'short') game.message = `The word has ${currentAnswer(game).length} letters — keep typing.`;
  } else if (value === 'BACK') {
    eraseLetter(game);
  } else if (/^[A-Z]$/.test(value)) {
    typeLetter(game, value);
  }
  refresh();
}

buildKeyboard(handleKey);
document.addEventListener('keydown', (event) => {
  if (document.getElementById('screen-play').classList.contains('hidden')) return;
  if (/^[a-zA-Z]$/.test(event.key)) handleKey(event.key.toUpperCase());
  else if (event.key === 'Enter') handleKey('ENTER');
  else if (event.key === 'Backspace') handleKey('BACK');
});

document.getElementById('btn-start').addEventListener('click', () => {
  game = newGame(Date.now() % 100000);
  refresh();
});
document.getElementById('btn-again').addEventListener('click', () => {
  game = newGame(Date.now() % 100000);
  refresh();
});
document.getElementById('btn-giveup').addEventListener('click', () => {
  giveUpRound(game);
  refresh();
});
document.getElementById('btn-quit').addEventListener('click', () => {
  renderTitle(best);
});

/** Feed a whole word as keystrokes, then Enter. */
function playWord(word) {
  for (const letter of word) typeLetter(game, letter);
  submitGuess(game);
}

/**
 * Stage a screenshot scene from a fresh seeded game:
 * start = the title screen; play = round 1 with two wrong guesses on the
 * board and the answer half-typed; end = all six rounds played out, so the
 * end screen shows a real final score.
 */
function stageShot(name) {
  game = newGame(seed);
  if (name === 'play') {
    const answer = currentAnswer(game);
    const wrong = sameLengthWords(answer, 2);
    for (const word of wrong) playWord(word);
    for (const letter of answer.slice(0, 3)) typeLetter(game, letter);
    renderPlay(game);
    return;
  }
  if (name === 'end') {
    while (!game.over) {
      const answer = currentAnswer(game);
      const wrong = sameLengthWords(answer, 2);
      for (const word of wrong) {
        if (!game.over) playWord(word);
      }
      if (!game.over) playWord(answer);
    }
    saveBest();
    renderEnd(game, best);
    return;
  }
  renderTitle(best);
}

if (shot === 'play' || shot === 'end') stageShot(shot);
else if (shot === 'start') stageShot('start');
else {
  renderTitle(best);
  showScreen('screen-title');
}
