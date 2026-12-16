import { Stickman } from './stickman.js';

const NAMES = [
  'Pip', 'Nova', 'Kip', 'Milo', 'Zed',
  'Ada', 'Leo', 'Toby', 'Iris', 'Rex',
  'Sora', 'Finn', 'Juno', 'Otis', 'Cleo',
];

const INITIAL_STATES = ['idle', 'walking', 'celebrating', 'sitting'];
const HATS = ['none', 'cap', 'tophat', 'crown'];
const HAIRS = ['none', 'spiky', 'bob'];
const SHIRTS = ['none', 'tshirt', 'shirt'];
const SHIRT_COLORS = ['#2563EB', '#16A34A', '#DC2626', '#9333EA', '#EAB308'];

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
    const appearance = {
      hat: HATS[num % HATS.length],
      hair: HAIRS[(num + 1) % HAIRS.length],
      glasses: num % 3 === 0,
      mustache: num % 4 === 0,
      shirt: SHIRTS[num % SHIRTS.length],
      shirtColor: SHIRT_COLORS[num % SHIRT_COLORS.length],
    };
    return new Stickman({ id, name, x, y, facing, animState: state, animPhase, appearance });
  }
}
