import { Stickman } from './stickman.js';

const NAMES = [
  'Pip', 'Nova', 'Kip', 'Milo', 'Zed',
  'Ada', 'Leo', 'Toby', 'Iris', 'Rex',
  'Sora', 'Finn', 'Juno', 'Otis', 'Cleo',
];

const INITIAL_STATES = ['idle', 'walking', 'celebrating', 'sitting'];

export class CharacterFactory {
  constructor() {
    this._nextId = 1;
  }

  reset() {
    this._nextId = 1;
  }

  create({ x, y, animState } = {}) {
    const num = this._nextId++;
    const id = `stick-${num}`;
    const name = `${NAMES[(num - 1) % NAMES.length]} #${num}`;
    const state = animState || INITIAL_STATES[(num - 1) % INITIAL_STATES.length];
    const facing = num % 2 === 0 ? 1 : -1;
    const animPhase = (num * 0.73) % (Math.PI * 2);
    return new Stickman({ id, name, x, y, facing, animState: state, animPhase });
  }
}
