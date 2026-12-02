// Word Bones rendering: DOM screens, tiles, guess grid and on-screen keyboard.
// Reads the game state from game.js and never holds game rules itself.
import { GUESSES_PER_ROUND, ROUNDS_PER_GAME, currentAnswer, currentRound, endTitle, skeletonTiles } from './game.js';

const $ = (id) => document.getElementById(id);
const KEY_ROWS = ['QWERTYUIOP', 'ASDFGHJKL', 'ZXCVBNM'];
const SCREENS = ['screen-title', 'screen-play', 'screen-end'];

/** Show exactly one screen by id. */
export function showScreen(id) {
  for (const name of SCREENS) $(name).classList.toggle('hidden', name !== id);
}

/** Title screen: best score from the browser's memory, or 0. */
export function renderTitle(best) {
  $('best-line').textContent = `Best score: ${best} / ${ROUNDS_PER_GAME * 100}`;
  showScreen('screen-title');
}

/** Build the on-screen keyboard once; `onKey` gets every key pressed. */
export function buildKeyboard(onKey) {
  const board = $('keyboard');
  board.innerHTML = '';
  for (const row of KEY_ROWS) {
    const rowEl = document.createElement('div');
    rowEl.className = 'kb-row';
    for (const letter of row) {
      const key = document.createElement('button');
      key.className = 'key';
      key.textContent = letter;
      key.dataset.letter = letter;
      key.addEventListener('click', () => onKey(letter));
      rowEl.appendChild(key);
    }
    board.appendChild(rowEl);
  }
  const last = board.lastElementChild;
  const enter = document.createElement('button');
  enter.className = 'key wide';
  enter.textContent = 'ENTER ⏎';
  enter.addEventListener('click', () => onKey('ENTER'));
  last.appendChild(enter);
  const back = document.createElement('button');
  back.className = 'key wide';
  back.textContent = '⌫ DEL';
  back.addEventListener('click', () => onKey('BACK'));
  last.appendChild(back);
}

/** Colour a keyboard key by the best mark its letter ever earned. */
function paintKey(letter, mark) {
  const key = document.querySelector(`.key[data-letter="${letter}"]`);
  if (!key) return;
  const rank = { green: 3, amber: 2, grey: 1 };
  const current = key.dataset.mark ?? '';
  if ((rank[mark] ?? 0) > (rank[current] ?? 0)) {
    key.classList.remove('green', 'amber', 'grey');
    key.classList.add(mark);
    key.dataset.mark = mark;
  }
}

/** Play screen: clue, skeleton, guess grid, typed letters, keyboard colours. */
export function renderPlay(game) {
  const round = currentRound(game);
  if (!round) return;
  const answer = currentAnswer(game);
  $('hud-round').textContent = `ROUND ${game.roundIndex + 1} / ${ROUNDS_PER_GAME}`;
  $('hud-score').textContent = `SCORE ${game.score}`;
  $('hud-guesses').textContent = `GUESSES LEFT ${GUESSES_PER_ROUND - game.guesses.length}`;
  $('clue-text').textContent = round.clue;
  $('word-len').textContent = String(answer.length);

  const skeleton = $('skeleton');
  skeleton.innerHTML = '';
  for (const tile of skeletonTiles(game)) {
    const el = document.createElement('span');
    el.className = `tile ${tile.gap ? 'gap' : 'bone'}`;
    el.textContent = tile.letter;
    skeleton.appendChild(el);
  }

  const grid = $('grid');
  grid.innerHTML = '';
  for (let row = 0; row < GUESSES_PER_ROUND; row += 1) {
    const rowEl = document.createElement('div');
    rowEl.className = 'row';
    const past = game.guesses[row];
    for (let col = 0; col < answer.length; col += 1) {
      const cell = document.createElement('span');
      if (past) {
        cell.className = `tile ${past.marks[col]}`;
        cell.textContent = past.word[col];
      } else if (row === game.guesses.length) {
        const letter = game.current[col] ?? '';
        cell.className = `tile ${letter ? 'current' : 'empty'}`;
        cell.textContent = letter;
      } else {
        cell.className = 'tile empty';
        cell.textContent = '';
      }
      rowEl.appendChild(cell);
    }
    grid.appendChild(rowEl);
  }

  for (const past of game.guesses) {
    for (let i = 0; i < past.word.length; i += 1) paintKey(past.word[i], past.marks[i]);
  }
  $('message').textContent = game.message || ' ';
  showScreen('screen-play');
}

/** End screen: final score, title, and one line per round. */
export function renderEnd(game, best) {
  $('end-title').textContent = endTitle(game.score);
  $('end-score').textContent = `${game.score} / ${ROUNDS_PER_GAME * 100}`;
  const solved = game.results.filter((r) => r.solved).length;
  $('end-blurb').textContent = `You rebuilt ${solved} of ${ROUNDS_PER_GAME} words from their bones.`;
  const recap = $('recap');
  recap.innerHTML = '';
  for (const result of game.results) {
    const line = document.createElement('div');
    const mark = document.createElement('span');
    mark.className = result.solved ? 'ok' : 'miss';
    mark.textContent = result.solved ? `✓ ${result.word}` : `✗ ${result.word}`;
    line.appendChild(mark);
    line.appendChild(document.createTextNode(
      ` — ${result.solved ? `cracked in ${result.guesses} guess${result.guesses > 1 ? 'es' : ''}, +${result.earned}` : 'not cracked, +0'} — ${result.clue}`,
    ));
    recap.appendChild(line);
  }
  $('end-best').textContent = `Best score: ${best} / ${ROUNDS_PER_GAME * 100}`;
  showScreen('screen-end');
}
