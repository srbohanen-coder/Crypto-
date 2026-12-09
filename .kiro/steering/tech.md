---
inclusion: always
---

# Tech — Virtual Crypto Slots

## Stack

- **Demo app:** plain HTML5 / CSS / JavaScript. **No build step, no
  framework, no bundler.** `app/index.html` + `app/app.js` +
  `app/styles.css`. State is local (`localStorage`); nothing leaves the
  browser.
- **Engine:** plain Node.js, no dependencies.
  `engine/slot-engine.js` mirrors `contracts/SlotEngine.sol`.
  Node **>= 18** (see `package.json` engines). Tests use the built-in
  runner: `node --test`.
- **Contract:** Solidity **0.8.20**, OpenZeppelin **4.9.6**
  (`ReentrancyGuard`). Compile with Hardhat (dev dependency, not
  installed in this repo). The contract is **not deployed** — no testnet,
  no mainnet.
- **Demo serving:** `npm run serve` (`python3 -m http.server 8000`),
  then open `http://localhost:8000/app/`.
- **Randomness:** demo uses commit-reveal (SHA-256 in the browser via
  Web Crypto `crypto.subtle`; `node:crypto` in the engine). Production
  uses Chainlink VRF — never a block hash alone, never an off-chain API.

## Commands (run from the repo root)

```sh
npm test        # node --test engine/slot-engine.test.js (7 tests)
npm run rtp     # node engine/slot-engine.js (Monte-Carlo RTP check, ~96.3%)
npm run serve   # python3 -m http.server 8000
```

Contract compile (only when touching `contracts/`; installs dev deps):

```sh
npm install --save-dev hardhat @openzeppelin/contracts
npx hardhat compile   # contracts/SlotEngine.sol
```

## Rules for working in this repo

- **The engine, the contract, and the app must agree.** Payout table,
  symbols, drop rates, and bet/bankroll bounds exist in three places:
  `engine/slot-engine.js`, `contracts/SlotEngine.sol`, `app/app.js`.
  Change one and you must change all three, plus the tests.
- **Never change payout or randomness without re-running the checks:**
  `npm test` must pass and `npm run rtp` must still show ≈96.30%.
- **Never add a dependency to the demo app.** It runs with no install.
  Node dev dependencies (Hardhat, OpenZeppelin) are for the contract only.
- **Never add secrets, keys, seed phrases, wallet credentials, or
  mainnet configuration.** There are none in this repo and there must
  never be any.
- **Never present the contract as deployed, audited, or production-ready.**
  It compiles cleanly; it is not deployed and not audited.
- **Keep the demo keyless and offline-capable.** No account, no keys,
  no network calls in the game loop. Any new feature that needs a key
  or a network service must be optional, clearly labelled, and must
  fall back to the existing keyless behaviour.
- **Keep the play-tokens-only compliance language** in the app footer,
  the README, and every submission document. Do not soften it.
