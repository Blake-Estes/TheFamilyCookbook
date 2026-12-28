import { APP_NAME } from '../ui/components.js';
import { h, icon } from '../ui/dom.js';
import { Page } from './page.js';

const field = (label, input, props = {}) => h('label', { className: 'field', ...props }, h('span', {}, label), input);

/** Asks for the family passcode, then for a name. */
export class SignInPage extends Page {
  #card = h('div', { className: 'card' });
  #passcode = h('input', { type: 'password', autocomplete: 'current-password', required: true });

  get tab() { return null; }
  get showsLibrary() { return false; }

  content() {
    this.#card.replaceChildren(this.#step('Next', 'Checking…', [field('Family passcode', this.#passcode)], () => this.#checkPasscode()));
    return [h('div', { className: 'welcome' }, icon('bowl'), h('h1', { className: 'app-name' }, APP_NAME)), this.#card];
  }

  async #checkPasscode() {
    const { members } = await this.app.api.call('login', { passcode: this.#passcode.value });
    this.#askName(members);
  }

  #askName(members) {
    const admin = h('input', { type: 'password', autocomplete: 'off' });
    const adminField = field('Admin passcode', admin, { hidden: true });
    const name = h('select', { required: true, onchange: () => {
      adminField.hidden = !members.find((m) => m.name === name.value)?.admin;
    } }, h('option', { value: '' }, 'Choose'), members.map((m) => h('option', { value: m.name }, m.name)));
    this.#card.replaceChildren(this.#step('Sign In', 'Signing In…', [field('Your name', name), adminField],
      () => this.#signIn(name.value, admin.value)));
    name.focus();
  }

  async #signIn(name, adminPasscode) {
    const { api, session, library, router } = this.app;
    session.start(await api.call('login', { passcode: this.#passcode.value, name, adminPasscode }));
    await library.sync();
    router.render();
  }

  /** A one-button form that runs its work when submitted. */
  #step(text, busyText, fields, work) {
    const problem = h('div');
    const next = h('button', { className: 'button primary wide' }, text);
    const onsubmit = (e) => { e.preventDefault(); this.runFrom(next, busyText, work, problem); };
    return h('form', { onsubmit }, fields, problem, next);
  }
}
