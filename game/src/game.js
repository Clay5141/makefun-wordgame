// Word Bones game logic: rounds, guesses, feedback colours, scoring.
// No DOM here — ui.js renders whatever this state says.
import { pickWords } from './words.js';

export const ROUNDS_PER_GAME = 6;
export const GUESSES_PER_ROUND = 6;
export const POINTS_PERFECT = 100;
export const POINTS_STEP = 15;

/** Score for a round solved on guess `used` (1-based); 0 when unsolved. */
export function roundScore(used) {
  if (used < 1 || used > GUESSES_PER_ROUND) return 0;
  return POINTS_PERFECT - POINTS_STEP * (used - 1);
}

/**
 * Wordle-style feedback for one guess against the answer.
 * Returns one mark per letter: 'green' (right letter, right spot),
 * 'amber' (letter in the word, wrong spot) or 'grey' (not in the word).
 * Duplicate letters are counted once, as the answer holds them.
 */
export function gradeGuess(guess, answer) {
  const marks = new Array(guess.length).fill('grey');
  const left = new Map();
  for (let i = 0; i < answer.length; i += 1) {
    if (guess[i] !== answer[i]) left.set(answer[i], (left.get(answer[i]) ?? 0) + 1);
  }
  for (let i = 0; i < guess.length; i += 1) {
    if (guess[i] === answer[i]) marks[i] = 'green';
  }
  for (let i = 0; i < guess.length; i += 1) {
    if (marks[i] === 'green') continue;
    const count = left.get(guess[i]) ?? 0;
    if (count > 0) {
      marks[i] = 'amber';
      left.set(guess[i], count - 1);
    }
  }
  return marks;
}

/** A fresh game: 6 rounds picked by seed, all counters at zero. */
export function newGame(seed) {
  return {
    seed,
    rounds: pickWords(ROUNDS_PER_GAME, seed),
    roundIndex: 0,
    guesses: [],
    current: '',
    score: 0,
    results: [],
    over: false,
    message: '',
  };
}

export function currentRound(game) {
  return game.rounds[game.roundIndex];
}

export function currentAnswer(game) {
  return currentRound(game).word;
}

/** Type one letter into the current guess; ignored when the row is full. */
export function typeLetter(game, letter) {
  if (game.over || currentRound(game) === undefined) return;
  if (game.current.length < currentAnswer(game).length) game.current += letter;
}

/** Erase the last typed letter. */
export function eraseLetter(game) {
  game.current = game.current.slice(0, -1);
}

/**
 * Submit the current guess. Returns 'short' (not enough letters yet),
 * 'solved', 'failed' (out of guesses) or 'continue'.
 */
export function submitGuess(game) {
  const answer = currentAnswer(game);
  if (game.current.length !== answer.length) return 'short';
  const guess = game.current;
  const marks = gradeGuess(guess, answer);
  game.guesses.push({ word: guess, marks });
  game.current = '';
  if (guess === answer) {
    const earned = roundScore(game.guesses.length);
    game.score += earned;
    game.results.push({ word: answer, clue: currentRound(game).clue, solved: true, guesses: game.guesses.length, earned });
    game.message = `Cracked it! +${earned} points.`;
    advance(game);
    return 'solved';
  }
  if (game.guesses.length >= GUESSES_PER_ROUND) {
    game.results.push({ word: answer, clue: currentRound(game).clue, solved: false, guesses: GUESSES_PER_ROUND, earned: 0 });
    game.message = `Out of guesses — the word was ${answer}.`;
    advance(game);
    return 'failed';
  }
  game.message = '';
  return 'continue';
}

/** Move to the next round, or end the game after the last one. */
function advance(game) {
  game.roundIndex += 1;
  game.guesses = [];
  game.current = '';
  if (game.roundIndex >= ROUNDS_PER_GAME) game.over = true;
}

/** Give up the round: score 0, reveal the word, move on. */
export function giveUpRound(game) {
  const answer = currentAnswer(game);
  game.results.push({ word: answer, clue: currentRound(game).clue, solved: false, guesses: game.guesses.length, earned: 0 });
  game.message = `Given up — the word was ${answer}.`;
  advance(game);
}

/** Title for the end screen, by how much of 600 the player scored. */
export function endTitle(score) {
  if (score >= 500) return 'MASTER BONE COLLECTOR';
  if (score >= 350) return 'SHARP DIGGER';
  if (score >= 200) return 'BONE COLLECTOR';
  return 'APPRENTICE DIGGER';
}

/** The skeleton tiles for the current round: bones and vowel gaps. */
export function skeletonTiles(game) {
  const answer = currentAnswer(game);
  const tiles = [];
  for (const letter of answer) {
    tiles.push('AEIOU'.includes(letter) ? { letter: '·', gap: true } : { letter, gap: false });
  }
  return tiles;
}
