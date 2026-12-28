import { APP_NAME, segments } from '../ui/components.js';
import { h, icon } from '../ui/dom.js';
import { Page } from './page.js';

const field = (label, input, props = {}) => h('label', { className: 'field', ...props }, h('span', {}, label), input);

const ACCESS = [[false, 'Standard'], [true, 'Administrator']];

/** Asks for the family passcode, then for a name. The administrator can also choose standard access, which needs no other passcode. */
export class SignInPage extends Page {
  #card = h('div', { className: 'card' });
  #passcode = h('input', { type: 'password', autocomplete: 'current-password', required: true });

  get tab() { return null; }
  get showsLibrary() { return false; }
  get isInUse() { return Boolean(this.#passcode.value); }

  content() {
    this.#card.replaceChildren(this.#step('Next', 'Checking…', [field('Family passcode', this.#passcode)], () => this.#checkPasscode()));
    return [h('div', { className: 'welcome' }, icon('bowl'), h('h1', {}, APP_NAME)), this.#card];
  }

  async #checkPasscode() {
    const { members } = await this.app.api.call('login', { passcode: this.#passcode.value });
    this.#askName(members);
  }

  #askName(members) {
    const admin = h('input', { type: 'password', autocomplete: 'off' });
    const adminField = field('Admin passcode', admin);
    let asAdmin = false;
    const access = h('div', { className: 'field' }, h('span', {}, 'Sign in as'),
      segments('Sign in as', ACCESS, asAdmin, (chosen) => { asAdmin = chosen; showFields(); if (asAdmin) admin.focus(); }));
    const showFields = () => {
      access.hidden = !members.find((m) => m.name === name.value)?.admin;
      adminField.hidden = access.hidden || !asAdmin;
    };
    const name = h('select', { required: true, onchange: showFields },
      h('option', { value: '' }, 'Choose'), members.map((m) => h('option', { value: m.name }, m.name)));
    showFields();
    this.#card.replaceChildren(this.#step('Sign In', 'Signing In…', [field('Your name', name), access, adminField],
      () => this.#signIn({ name: name.value, asAdmin, adminPasscode: admin.value })));
    name.focus();
  }

  async #signIn(person) {
    const { api, session, library, router } = this.app;
    session.start(await api.call('login', { passcode: this.#passcode.value, ...person }));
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
