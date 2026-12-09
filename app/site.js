// Mounts the assistant inside the existing page. Load it with:
//   <script type="module" src="site.js"></script>
// The page needs the mount markup from the assistant section in index.html.
import { App } from './app.js';

// Boots the browser runtime in the page's assistant section.
//
// It points the runtime at this folder, so the manifest, network and actions
// load from the same place as the page. Before each irreversible action, it
// shows its own confirmation dialog, written for the visitor.
export class AssistantMount {
  static GREETING = 'Hi, I\'m Mara. I can check your balance and my prices, spin the demo slots, sell your collectibles, and verify any spin was fair — all in play CHIPS. What would you like to do?';

  // The confirmation dialog's words for each irreversible action. Name each
  // button after what it does, so that "Cancel" never has two meanings.
  static DIALOGS = {
    spin: {
      title: 'Spin the slots?',
      sentence: 'This spins once at the bet below, using play CHIPS.',
      confirm: 'Spin',
      decline: 'Don\'t spin',
    },
    sell_collectible: {
      title: 'Sell this collectible?',
      sentence: 'Mara buys it at the price below. Her price for it falls 10% on the next sale.',
      confirm: 'Sell it',
      decline: 'Keep it',
    },
    fast_forward: {
      title: 'Fast-forward a week of trading?',
      sentence: 'Seven days of NPC trading will move Mara\'s stock and prices. It cannot be undone.',
      confirm: 'Fast-forward',
      decline: 'Don\'t fast-forward',
    },
  };

  static async start() {
    const status = document.querySelector('#assistant-status');
    try {
      const { boot } = await import('./runtime/runtime.js');
      const booted = await boot();
      AssistantMount.engine = booted.engine;
      AssistantMount.defaultReview = booted.engine.onActionConfirm;
      booted.engine.onActionConfirm = AssistantMount.review;
      return booted.engine;
    } catch (error) {
      // The page must keep working without the assistant.
      status.textContent = 'The assistant could not load. You can still use the page directly.';
      console.error('Assistant startup failed', error);
      return null;
    }
  }

  // Ask the visitor to confirm actions before they run. One of this page's
  // actions listed in DIALOGS gets this page's dialog. Anything else gets
  // the runtime's own dialog.
  static async review(items) {
    let confirmed = false;
    const pageOrigin = new URL(document.URL).origin;
    if (items.length > 1) {
      for (const item of items) {
        if (item.origin === pageOrigin && Object.hasOwn(AssistantMount.DIALOGS, item.action)) {
          throw new Error(`Nothing ran. "${AssistantMount.DIALOGS[item.action].confirm}" needs its own confirmation, so ask the assistant to do that on its own.`);
        }
      }
    }
    const own = items.length === 1 && items[0].origin === pageOrigin;
    if (own && Object.hasOwn(AssistantMount.DIALOGS, items[0].action)) {
      const content = AssistantMount.dialogContent(items[0]);
      if (content.refusal) {
        // A dialog would offer a button that cannot work. The runtime runs
        // nothing and gives the agent this reason as an "Error from tool".
        throw new Error(content.refusal);
      }
      confirmed = await new Promise(AssistantMount.openDialog.bind(null, content));
    } else {
      confirmed = await AssistantMount.defaultReview(items);
    }
    AssistantMount.keepFocusInChat();
    return confirmed;
  }

  static dialogContent(item) {
    let details = {};
    try {
      details = AssistantMount.reviewDetails(item.action, item.arguments) || {};
    } catch (error) {
      console.error('Could not add details to the confirmation dialog', error);
    }
    return {
      ...AssistantMount.DIALOGS[item.action],
      details,
      refusal: details.refusal,
      exact: `${item.action} on ${item.origin} (${item.effect})\n${JSON.stringify(item.arguments, null, 2)}`,
    };
  }

  // Readable details for each irreversible action, from the page's own
  // read-only checks. When the check refuses, return { refusal: reason }.
  static reviewDetails(action, args) {
    if (action === 'spin') {
      const check = App.page.checkSpin(args.bet);
      if (!check.ok) return { refusal: check.reason };
      return { Bet: `${check.bet} CHIPS`, Balance: `${check.balance} CHIPS` };
    }
    if (action === 'sell_collectible') {
      const check = App.page.checkSell(args.name);
      if (!check.ok) return { refusal: check.reason };
      return {
        Item: check.name,
        'Mara pays': `${check.price} CHIPS`,
        'You own': String(check.owned),
        Balance: `${check.balance} CHIPS`,
      };
    }
    return {};
  }

  static openDialog(content, resolve) {
    const dialog = document.createElement('dialog');
    dialog.className = 'assistant-review';
    dialog.setAttribute('aria-labelledby', 'assistant-review-title');
    const heading = document.createElement('h2');
    heading.id = 'assistant-review-title';
    heading.textContent = content.title;
    heading.tabIndex = -1;
    heading.autofocus = true;
    const sentence = document.createElement('p');
    sentence.textContent = content.sentence;
    dialog.append(heading, sentence);
    const exact = document.createElement('details');
    const exactLabel = document.createElement('summary');
    exactLabel.textContent = 'Technical details';
    const exactText = document.createElement('pre');
    exactText.textContent = content.exact;
    exact.append(exactLabel, exactText);
    const entries = Object.entries(content.details);
    if (entries.length) {
      const list = document.createElement('dl');
      for (const [label, value] of entries) {
        const term = document.createElement('dt');
        term.textContent = label;
        const description = document.createElement('dd');
        description.textContent = String(value);
        list.append(term, description);
      }
      dialog.append(list);
    } else {
      exact.open = true;
    }
    const confirmButton = document.createElement('button');
    confirmButton.textContent = content.confirm;
    confirmButton.addEventListener('click', dialog.close.bind(dialog, 'confirm'));
    const declineButton = document.createElement('button');
    declineButton.className = 'assistant-decline';
    declineButton.textContent = content.decline;
    declineButton.addEventListener('click', dialog.close.bind(dialog, 'decline'));
    dialog.addEventListener('close', AssistantMount.finishDialog.bind(null, dialog, resolve));
    dialog.append(exact, confirmButton, declineButton);
    document.body.append(dialog);
    dialog.showModal();
  }

  static finishDialog(dialog, resolve) {
    dialog.remove();
    resolve(dialog.returnValue === 'confirm');
  }

  static keepFocusInChat() {
    if (document.activeElement === document.body || document.activeElement === null) {
      document.querySelector('#agent-input')?.focus();
    }
  }
}

// Boot only in a browser. Node tests import this file to check the dialog's words.
if (typeof window !== 'undefined') {
  await AssistantMount.start();
}
