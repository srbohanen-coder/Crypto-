// Registers Virtual Crypto Slots' operations with the agent runtime.
// agent-manifest.json loads this module through "actions.module". Only the
// names in "actions.agentTools" become model tools, called website_<name>.
//
// Each action wraps a method on App.page, the page object app.js exports, so
// the assistant and the page's own buttons share one set of rules. Operations
// refuse bad input by returning { ok: false, reason } and change nothing then;
// a thrown error is reported to the agent as "unknown outcome".
import { App } from './app.js';

const BET_OPTIONS = [1, 5, 10, 25, 50, 100];

class SiteActions {
  static registerActions(actions) {
    actions.register(SiteActions.getGameStateAction());
    actions.register(SiteActions.getPayoutTableAction());
    actions.register(SiteActions.spinAction());
    actions.register(SiteActions.setBetAction());
    actions.register(SiteActions.sellCollectibleAction());
    actions.register(SiteActions.fastForwardAction());
    actions.register(SiteActions.verifyLastSpinAction());
    actions.register(SiteActions.refillChipsAction());
    actions.register(SiteActions.connectDemoWalletAction());
  }

  static getGameStateAction() {
    return {
      name: 'get_game_state',
      description: 'Read the live game state: CHIPS balance, current bet, last win, demo wallet status, your collectibles, Mara\'s stock and the price she pays for each collectible, your recent spins, and how many spins you have made. Call it before answering about any of these, and again in each turn that needs it: the visitor can also use the page.',
      effect: 'read',
      inputSchema: { type: 'object', properties: {}, additionalProperties: false },
      execute: () => App.page.getState(),
    };
  }

  static getPayoutTableAction() {
    return {
      name: 'get_payout_table',
      description: 'Read the payout table (what each reel combination pays), the analytic RTP of 96.30%, the collectible drop rate, and how provably-fair commit-reveal works in this demo. Call it before answering about payouts, odds, fairness, or RTP.',
      effect: 'read',
      inputSchema: { type: 'object', properties: {}, additionalProperties: false },
      execute: () => App.page.getPayoutTable(),
    };
  }

  static spinAction() {
    return {
      name: 'spin',
      description: 'Spin the slot machine. Costs the bet in play CHIPS and pays out from the payout table; a jackpot or a ~1% drop also gives a collectible. The visitor must confirm before it runs. Returns the reels, payout, any collectible, and the new balance — or ok false with a reason when the balance is too low. Only spin when the visitor asks.',
      effect: 'irreversible',
      inputSchema: {
        type: 'object',
        properties: {
          bet: { type: 'integer', enum: BET_OPTIONS, description: 'Bet in CHIPS. Leave out to use the bet already set on the page.' },
        },
        additionalProperties: false,
      },
      execute: (args) => App.page.spin(args.bet),
    };
  }

  static setBetAction() {
    return {
      name: 'set_bet',
      description: 'Set the bet for the next spin, in CHIPS. Does not spin. Returns the new bet, or ok false with a reason when the amount is not one of 1, 5, 10, 25, 50 or 100.',
      effect: 'write',
      inputSchema: {
        type: 'object',
        required: ['bet'],
        properties: {
          bet: { type: 'integer', enum: BET_OPTIONS, description: 'Bet in CHIPS: 1, 5, 10, 25, 50 or 100.' },
        },
        additionalProperties: false,
      },
      execute: (args) => App.page.setBet(args.bet),
    };
  }

  static sellCollectibleAction() {
    return {
      name: 'sell_collectible',
      description: 'Sell one collectible you own to Mara for the price she currently pays. Her price falls 10% each time you sell her that item, so say the price before selling. The visitor must confirm before it runs. Returns the price paid and the new balance — or ok false with a reason when you do not own the item. Only sell when the visitor asks, naming the item.',
      effect: 'irreversible',
      inputSchema: {
        type: 'object',
        required: ['name'],
        properties: {
          name: { type: 'string', enum: App.collectibleNames(), description: 'Name of the collectible to sell, from website_get_game_state.' },
        },
        additionalProperties: false,
      },
      execute: (args) => App.page.sellCollectible(args.name),
    };
  }

  static fastForwardAction() {
    return {
      name: 'fast_forward',
      description: 'Simulate a week of NPC trading with Mara: each day another trader buys from or sells to her, so her stock and prices move. The visitor must confirm before it runs. Returns the seven daily log lines. Only run it when the visitor asks.',
      effect: 'irreversible',
      inputSchema: { type: 'object', properties: {}, additionalProperties: false },
      execute: () => App.page.fastForward(),
    };
  }

  static verifyLastSpinAction() {
    return {
      name: 'verify_last_spin',
      description: 'Verify the most recent spin against its commit-reveal proof: check that SHA-256(reveal) equals the commitment and SHA-256(commitment + reveal) equals the outcome hash. Returns verified true or false with the bet, reels, payout, commitment, reveal and hash. Call it when the visitor asks whether a spin was fair.',
      effect: 'read',
      inputSchema: { type: 'object', properties: {}, additionalProperties: false },
      execute: () => App.page.verifyLastSpin(),
    };
  }

  static refillChipsAction() {
    return {
      name: 'refill_chips',
      description: 'Refill the demo CHIPS balance to 1,000 when it has run low. Demo play tokens only — they cannot be bought, sold, or cashed out. Returns the new balance, or ok false with a reason when the balance is already 1,000 or more.',
      effect: 'write',
      inputSchema: { type: 'object', properties: {}, additionalProperties: false },
      execute: () => App.page.refillChips(),
    };
  }

  static connectDemoWalletAction() {
    return {
      name: 'connect_demo_wallet',
      description: 'Connect the demo wallet (demo-player.testnet). No seed phrase, no keys — a demo label only. Returns the wallet name. Only connect when the visitor asks.',
      effect: 'write',
      inputSchema: { type: 'object', properties: {}, additionalProperties: false },
      execute: () => App.page.connectDemoWallet(),
    };
  }
}

export { SiteActions };
