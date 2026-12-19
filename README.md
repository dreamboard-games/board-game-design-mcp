# Dreamboard Studio: Board Game & Card Game Design MCP Server

[![MCP Registry](https://img.shields.io/badge/MCP_Registry-games.dreamboard%2Fstudio-B85F43)](https://registry.modelcontextprotocol.io/v0.1/servers?search=games.dreamboard/studio)
[![Dreamboard connector quality and health on Glama](https://glama.ai/mcp/connectors/games.dreamboard/studio/badges/score.svg)](https://glama.ai/mcp/connectors/games.dreamboard/studio)
[![Works with](https://img.shields.io/badge/works_with-Claude_%7C_ChatGPT_%7C_Claude_Code_%7C_Cursor-332E2A)](#quickstart)
[![License: MIT](https://img.shields.io/badge/license-MIT-332E2A)](LICENSE)

**Turn a game idea into an editable deck.** Dreamboard Studio's hosted MCP server lets you design cards with your AI assistant, preview them in chat, then print a PDF or playtest with friends in a browser.

**[Try Dreamboard on Glama](https://glama.ai/mcp/connectors/games.dreamboard/studio)** · [Connect your own MCP client](#quickstart)

<p align="center">
  <a href="https://dreamboard.games/mcp">
    <img src="assets/dreamboard-mcp-demo.gif" width="960" alt="Screen recording: one prompt in Claude creates six illustrated creature cards in Dreamboard Studio in 2 minutes 28 seconds and previews them in the chat. The film then shows the cards with their layout tidied in one follow-up, a print-and-play PDF with crop marks and card backs, and a browser playtest table." />
  </a>
  <br />
  <sub>One prompt in Claude, recorded live and sped up. Six playable cards in 2 min 28 s, layout tidied in one follow-up.</sub>
</p>

- **Remote endpoint:** `https://api.dreamboard.games/mcp` (Streamable HTTP, OAuth 2.0 with PKCE; no local server or API key)
- **Official MCP Registry:** [`games.dreamboard/studio`](https://registry.modelcontextprotocol.io/v0.1/servers?search=games.dreamboard/studio)
- **Website and guides:** [dreamboard.games/mcp](https://dreamboard.games/mcp)
- **Pricing:** free to start; Designer plan US$15/month ([pricing](https://dreamboard.games/pricing.md))
- **Play games made in Dreamboard:** [dreamboard.games/games](https://dreamboard.games/games), solo against bots, no sign-in

---

## Quickstart

Every client connects to the same hosted endpoint, `https://api.dreamboard.games/mcp`. Sign in to Dreamboard in the browser when your client asks.

### Glama

1. Open the [Dreamboard connector](https://glama.ai/mcp/connectors/games.dreamboard/studio) and choose **Try in Browser**.
2. In MCP Inspector, select **Authenticate** and sign in to Dreamboard.
3. Under **Tools**, run `list_templates` with no arguments (`{}`). You'll see starter games, card counts and example cards. This reads the public catalog without opening or changing your projects.

Try this prompt in a connected chat.

> Show me two Dreamboard templates for a card game. Compare their card counts and suggest one rule I could change in each. Let me pick one before creating a project.

### Claude (claude.ai and Claude Desktop)

1. Open **Settings → Connectors → Add custom connector**.
2. Enter `https://api.dreamboard.games/mcp`.
3. Click **Add** and sign in.

Setup guide: [dreamboard.games/connect/claude](https://dreamboard.games/connect/claude)

### Claude Code

Install the Dreamboard plugin, which adds the MCP server and a tabletop design skill:

```text
/plugin install dreamboard --marketplace dreamboard-games/dreamboard-sdk
```

Or add only the remote server:

```sh
claude mcp add --transport http dreamboard https://api.dreamboard.games/mcp
```

### ChatGPT

Install the [Dreamboard plugin in ChatGPT](https://chatgpt.com/plugins/plugin_asdk_app_6afd8861b9d48191bc70002a782615f1) and sign in to your Dreamboard account. Setup guide (including manual MCP connection): [dreamboard.games/connect/chatgpt](https://dreamboard.games/connect/chatgpt)

<details>
<summary><strong>Cursor</strong></summary>

Add to `~/.cursor/mcp.json` (or `.cursor/mcp.json` in a project):

```json
{
  "mcpServers": {
    "dreamboard": {
      "url": "https://api.dreamboard.games/mcp"
    }
  }
}
```

</details>

<details>
<summary><strong>Codex</strong></summary>

```sh
codex plugin marketplace add dreamboard-games/dreamboard-sdk
codex plugin add dreamboard@dreamboard-games
```

</details>

<details>
<summary><strong>VS Code / GitHub Copilot Chat</strong></summary>

Run **MCP: Add Server**, choose **HTTP**, enter `https://api.dreamboard.games/mcp` and name it `dreamboard`. Or add `.vscode/mcp.json`:

```json
{
  "servers": {
    "dreamboard": {
      "type": "http",
      "url": "https://api.dreamboard.games/mcp"
    }
  }
}
```

</details>

<details>
<summary><strong>Gemini CLI</strong></summary>

Merge into `~/.gemini/settings.json`:

```json
{
  "mcpServers": {
    "dreamboard": {
      "httpUrl": "https://api.dreamboard.games/mcp"
    }
  }
}
```

</details>

<details>
<summary><strong>Antigravity</strong></summary>

Add to `~/.gemini/config/mcp_config.json`:

```json
{
  "mcpServers": {
    "dreamboard": {
      "url": "https://api.dreamboard.games/mcp"
    }
  }
}
```

</details>

---

## What one prompt makes

The recording above started from this message in Claude:

> Use Dreamboard to make a small creature card game. Creatures have cost, power, health, an ability and illustrated artwork. Make six creatures and show me the cards.

Claude picked the artwork from the free Kitbitz collection (CC0). Dreamboard doesn't generate art.

### Cards you can see in the chat

Claude saves each card to a shared template in Dreamboard Studio and renders the real card faces in the conversation. Every card stays editable in Studio: cost, art, ability text and stats.

<img src="assets/preview-cards.png" width="720" alt="Dreamboard card preview inside a Claude chat showing Gloop the Slime, Thornmaw Chomper and Wisp the Friendly Ghost card fronts and the Emberwild card back, with Review and edit and Playtest buttons." />

### A print-and-play PDF

> Give me a print-and-play PDF of the deck with crop marks.

The PDF has crop marks and matching backs, ready for a home printer.

<img src="assets/print-and-play.png" width="720" alt="Print-and-play PDF pages: a sheet of four creature card fronts with crop marks next to a sheet of matching green Emberwild card backs." />

### A browser playtest table

> Set up a two-player table. Shuffle the deck, deal three cards to each player and give each player a battlefield row. Then give me a playtest link.

Free Play opens the table in a browser with nothing to install. Players deal, draw and play cards by hand and apply the rules themselves. To have the rules enforced by code, see [Customise](#how-is-free-play-different-from-customise).

<img src="assets/playtest.jpg" width="720" alt="Dreamboard Free Play table in the browser: a deck and discard pile in the centre, creature cards on Player 1's battlefield row and a hand of cards at the bottom." />

### Code-enforced rules (Customise)

When a prototype is ready for enforced rules, confirm **Customise** to build the game as TypeScript with [`@dreamboard-games/sdk`](https://github.com/dreamboard-games/dreamboard-sdk). Coding clients such as Claude Code and Codex can enforce legal moves, turn order, scoring and bots, covered by Vitest reducer tests.

[**Play Overtrick in your browser**](https://dreamboard.games/games/overtrick) (solo against bots, no sign-in) — a trick-taking and deck-building game designed in Dreamboard Studio and built with Customise.

<a href="https://dreamboard.games/games/overtrick">
  <img src="assets/overtrick-customise.webp" width="720" alt="Overtrick running in Dreamboard with code-enforced rules: Round 2/6, Trick 2/8, Led spades, Trump spades, bid trackers for four seats, bot opponents and legal-play prompts." />
</a>

### More starting prompts

Full walkthroughs are in [`examples.md`](examples.md).

- **Trading card game:** *Start with two card types, creatures and tactics. Creatures have cost, power, health and an ability. Give each player six creatures and two tactics. Show me the smallest shield card next to the longest ability before you fill both decks.*
- **Deck-building game:** *Give each player a ten-card starter deck with seven copper and three blanks. Make three market piles: a two-cost draw card, a four-cost silver and a six-cost victory card. Deal five. Purchases go to discard. End the game when the victory pile empties.*
- **Trick-taking game:** *Make 24 cards, ranks one to six in four suits. Deal eight each. Players must follow suit if they can. Highest card of the led suit wins; the winner leads next. Give the last trick a two-point bonus.*
- **Board game prototype:** *Make a route of six stops. Give each player a pawn represented by a coloured card, two delivery cards and a score counter. On your turn, move one stop or deliver at your destination. First to three deliveries wins.*
- **Proof sheet:** *Show me our longest rules text at the actual layout proportions. Then prepare a one-of-each A4 proof sheet with crop marks so I can check readability before printing duplicates.*
- **Multiplayer playtest:** *Use our saved table setup. Prepare this revision for a three-player browser playtest and give me the link when it is ready.*

---

## Why use a board game design MCP server?

| Capability | Chat-only AI / artifacts | Manual VTT sandbox | Dreamboard Studio MCP |
|---|---|---|---|
| **Editable card layouts and data** | Regenerates from scratch on edits | External spreadsheet or image import | Shared card templates, `cards.csv` / `.dreamboard` ZIP, visual Studio editor |
| **Card proofing in the chat** | Text or ad-hoc SVG | Manual upload | `preview_cards` renders real card faces at layout proportions |
| **Zero-install browser multiplayer** | Single-player web artifact | Desktop client or manual setup | Browser playtest link (`get_playtest_link`) |
| **Rules enforcement and automated tests** | Rule checks in chat | Players enforce manually | Optional Customise step builds TypeScript game rules and Vitest suites with `@dreamboard-games/sdk` |
| **Print-and-play PDF** | Manual formatting | External tool | Proof sheets and duplex print-and-play PDFs with bleed and crop marks (`get_export_link`) |
| **Ownership** | Trapped in chat history | Proprietary save | Offline-capable Studio and editable `.dreamboard` ZIP backups; no training on your projects |

---

## Tools

Your client discovers the server's tools when it connects. The main ones, by stage, are below; [`tools.md`](tools.md) lists their required arguments.

| Stage | Tools |
|---|---|
| **Discovery and guides** | `list_projects`, `read_project`, `list_templates`, `read_guide` |
| **Projects and cards** | `create_project`, `remix_template`, `create_card_type`, `update_card_type_template`, `create_card`, `update_card`, `import_cards`, `preview_cards` |
| **Rules and table setup** | `update_rulebook`, `update_table_setup` |
| **Playtest and print** | `get_playtest_link`, `get_export_link` |
| **Code-enforced rules (Customise)** | `customise_project`, `read_project_source`, `apply_project_changes`, `read_build_status` |

---

## FAQ

### Is there an MCP server for AI board game design?
Yes. Dreamboard Studio is a hosted MCP server at `https://api.dreamboard.games/mcp` for designing board games and card games with AI assistants. It is listed in the official MCP Registry as `games.dreamboard/studio` and works with Claude, ChatGPT, Claude Code, Cursor, Codex, VS Code, Gemini CLI and Antigravity.

### How do I create a trading card game with AI?
Connect Dreamboard to your assistant and describe the card types and stats, for example creatures with cost, power, health and an ability. The assistant creates a card template, fills in the cards with artwork, shows you previews in the chat and saves everything to Dreamboard Studio, where you can keep editing. See the [trading card game guide](https://dreamboard.games/mcp/trading-card-game).

### Can Claude make a deck-building game?
Yes. With Dreamboard connected, Claude can create the starter deck, market piles and rulebook, then set up a table for a browser playtest. See the [deck-building game guide](https://dreamboard.games/mcp/deck-building-game).

### Can ChatGPT create a playable board game?
Yes, with the Dreamboard app connected in ChatGPT. It creates the cards and table setup and gives you a Free Play link where players move pieces and apply the rules by hand. For a version where the rules are enforced by code, use Customise.

### How do I make printable custom game cards?
Ask for a print-and-play PDF or a proof sheet. Dreamboard exports cards with bleed, crop marks and matching backs for a home printer. Exports for home printing are free.

### How is Free Play different from Customise?
- **Free Play** is an instant browser table. Players deal, draw and move cards and counters by hand and apply the rules themselves. It is best for early playtests.
- **Customise** is a step you confirm per project. It builds the game as TypeScript with [`@dreamboard-games/sdk`](https://github.com/dreamboard-games/dreamboard-sdk), so costs, legal moves and scoring are enforced by code and covered by Vitest tests.

### What tools support automated board game playtesting?
Dreamboard's Customise step turns a project into a rules-enforced game with reducer tests you can run in a coding workspace such as Claude Code or Codex. See [automated playtesting](https://dreamboard.games/mcp/automated-playtesting).

### Can I develop a board game with Claude Code?
Yes. The Dreamboard plugin for Claude Code adds the MCP server and a tabletop design skill. Claude Code can design the cards in Studio and, after Customise, edit and test the game's TypeScript source. See [board games with Claude Code](https://dreamboard.games/mcp/claude-code).

### Can I playtest a custom card game in the browser?
Yes. A Dreamboard playtest link opens a multiplayer table in the browser with nothing to install. You can also [play finished Dreamboard games](https://dreamboard.games/games) solo against bots without signing in.

### Do I need to install anything?
No. The server is hosted and uses OAuth sign-in. Studio runs in the browser and can also be installed for offline use.

### Is Dreamboard free?
Local creation, solo playtesting, editable `.dreamboard` ZIP backups and home print-and-play PDFs are free without an account. A free account adds one cloud-synced project (up to 250 MB) with remote MCP access and Free Play rooms. The Designer plan is US$15/month for more cloud projects, coding-agent builds and commercial exports. Details: [dreamboard.games/pricing.md](https://dreamboard.games/pricing.md).

### Does Dreamboard generate AI art?
No. Your assistant picks artwork from human-made CC0 and CC-BY collections, or you upload your own. Dreamboard doesn't generate illustrations and doesn't train AI models on your projects. Local projects stay on your device and cloud sync is opt-in per project. AI handles the busywork, like card data, layouts and a digital prototype; the mechanics, art direction and playtesting stay yours.

---

## Guides and links

- [Dreamboard MCP overview](https://dreamboard.games/mcp)
- [Board game design with MCP](https://dreamboard.games/mcp/board-game)
- [Trading card game with AI](https://dreamboard.games/mcp/trading-card-game)
- [Deck-building game with AI](https://dreamboard.games/mcp/deck-building-game)
- [Trick-taking game with AI](https://dreamboard.games/mcp/trick-taking-game)
- [Automated playtesting and reducer tests](https://dreamboard.games/mcp/automated-playtesting)
- [Building board games with Claude Code](https://dreamboard.games/mcp/claude-code)
- [Play games made in Dreamboard](https://dreamboard.games/games)
- [Machine-readable site summary (`llms.txt`)](https://dreamboard.games/llms.txt)
- [Public TypeScript SDK and reference games](https://github.com/dreamboard-games/dreamboard-sdk)
