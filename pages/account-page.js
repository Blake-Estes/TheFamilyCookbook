import { Appearance } from '../core/appearance.js';
import { NEEDS_ONLINE, button, panel, segments, sizeControl } from '../ui/components.js';
import { confirmBox, toast } from '../ui/dialogs.js';
import { h, showDate, showDateTime } from '../ui/dom.js';
import { Page } from './page.js';

/** Who is signed in, how the app looks, and deleted recipes. */
export class AccountPage extends Page {
  get tab() { return 'account'; }

  get header() { return { title: 'Account' }; }

  content() {
    const { session: { user }, library, appearance } = this.app;
    return [
      panel('person', user.name,
        h('p', {}, user.admin ? 'Administrator' : 'Author'),
        h('p', { className: 'soft' }, library.syncedAt ? `Updated ${showDateTime(library.syncedAt)}` : 'Recipes not loaded yet')),
      panel('textSize', 'Text Size', sizeControl(appearance)),
      panel('appearance', 'Appearance', segments('Appearance', Appearance.MODES, appearance.mode, (mode) => { appearance.mode = mode; })),
      panel('deleted', 'Recently Deleted',
        library.deleted.length ? library.deleted.map((recipe) => this.#deletedRow(recipe)) : h('p', { className: 'soft' }, 'None')),
      button('Sign Out', () => this.#signOut(), { style: 'primary wide' }),
    ];
  }

  #deletedRow({ id, title, deleted, deletedBy }) {
    const restore = async () => {
      await this.app.library.restore(id);
      toast('Recipe restored');
      this.app.router.render();
    };
    const el = button('Restore', () => this.runFrom(el, 'Restoring…', restore), NEEDS_ONLINE);
    return h('div', { className: 'row' }, h('div', {}, title, h('small', {}, `${deletedBy}, ${showDate(deleted)}`)), el);
  }

  async #signOut() {
    if (!await confirmBox('Sign out?', 'You will need the family passcode to return.', 'Sign Out')) return;
    const { session, library, drafts, router } = this.app;
    drafts.discard();
    session.end();
    router.go('/');
    await library.clear();
  }
}
