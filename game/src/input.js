export class InputHandler {
  constructor() {
    this.keys = {};
    window.addEventListener('keydown', e => {
      this.keys[e.key.toLowerCase()] = true;
      if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(e.key.toLowerCase())) {
        e.preventDefault();
      }
    });
    window.addEventListener('keyup', e => {
      this.keys[e.key.toLowerCase()] = false;
    });
  }

  get up() { return this.keys['arrowup'] || this.keys['w']; }
  get down() { return this.keys['arrowdown'] || this.keys['s']; }
  get left() { return this.keys['arrowleft'] || this.keys['a']; }
  get right() { return this.keys['arrowright'] || this.keys['d']; }
  get pause() { return this.keys['p']; }
  get restart() { return this.keys['r']; }
}
