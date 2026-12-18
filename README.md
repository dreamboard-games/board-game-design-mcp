# Dreamboard Studio — Board Game & Card Game Design MCP Server

**Dreamboard Studio** (`games.dreamboard/studio`) is a hosted remote Model Context Protocol (MCP) server for designing, playtesting, and printing board games and card games with AI assistants. Connect Claude, ChatGPT, Claude Code, Cursor, Codex, Antigravity, Gemini CLI, or VS Code to turn prompts into editable Studio cards, print-and-play PDFs, and rules-enforced browser multiplayer playtests.

- **Remote MCP Endpoint:** `https://api.dreamboard.games/mcp` (Streamable HTTP, OAuth 2.0 PKCE — no local server or API key required)
- **Official MCP Registry:** [`games.dreamboard/studio`](https://registry.modelcontextprotocol.io/v0.1/servers?search=games.dreamboard/studio)
- **Website & Guides:** [dreamboard.games/mcp](https://dreamboard.games/mcp)
- **Pricing:** Free to start (unlimited local Studio + 1 cloud-synced MCP project + browser Free Play); Designer plan US$15/month ([structured pricing](https://dreamboard.games/pricing.md))
- **Public SDK & Coding-Agent Plugin:** [`dreamboard-games/dreamboard-sdk`](https://github.com/dreamboard-games/dreamboard-sdk)

---

## Why use a board game design MCP server?

| Capability | Chat-only AI / Artifacts | Manual VTT sandbox | Dreamboard Studio MCP |
|---|---|---|---|
| **Editable card layouts & data tables** | Regenerates from scratch on edits | External spreadsheet / image import | Shared card templates, `cards.csv` / `.dreamboard` ZIP, visual Studio editor |
| **Visual card proofing in chat** | Text or ad-hoc SVG | Manual upload | `preview_cards` renders actual card faces at layout proportions |
| **Zero-install browser multiplayer** | Single-player web artifact | Desktop client or manual setup | Instant browser playtest room link (`get_playtest_link`) |
| **Rules enforcement & automated tests** | Hallucinated rule checks in chat | Players enforce manually | Optional Customise step compiles deterministic TypeScript reducers + Vitest suites via `@dreamboard-games/sdk` |
| **Print-and-play PDF export** | Manual formatting | External tool | Proof sheets & duplex print-and-play PDFs with bleed and cut marks (`get_export_link`) |
| **Local-first ownership** | Trapped in chat history | Proprietary save | Offline PWA + editable `.dreamboard` ZIP backups; no training on your projects |

---

## Quickstart: Connect in 60 seconds

Every client connects to the same hosted endpoint:

```text
https://api.dreamboard.games/mcp
```

No local binary, Docker container, or static API key is needed. Complete the browser OAuth sign-in when your client prompts you.

### Claude Code

Install the Dreamboard plugin (MCP server + tabletop design skill):

```text
/plugin install dreamboard --marketplace dreamboard-games/dreamboard-sdk
```

Or add the remote MCP server directly via CLI:

```sh
claude mcp add --transport http dreamboard https://api.dreamboard.games/mcp
```

### Claude Desktop & Claude.ai

1. Open **Settings → Connectors → Add custom connector**.
2. Enter `https://api.dreamboard.games/mcp`.
3. Click **Add** and complete browser OAuth sign-in.

See the [Claude setup guide](https://dreamboard.games/connect/claude).

### ChatGPT

Find **Dreamboard** in the [ChatGPT Apps directory](https://chatgpt.com/apps) and connect your Dreamboard account. See the [ChatGPT setup guide](https://dreamboard.games/connect/chatgpt).

### Cursor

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

### Codex

```sh
codex plugin marketplace add dreamboard-games/dreamboard-sdk
codex plugin add dreamboard@dreamboard-games
```

### Antigravity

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

### Gemini CLI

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

### VS Code / GitHub Copilot Chat

Run **MCP: Add Server**, select **HTTP**, enter `https://api.dreamboard.games/mcp`, and name it `dreamboard` (or add `.vscode/mcp.json`):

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

---

## Example Prompts

Once connected, verify your connection by asking:

> Which saved Dreamboard projects can I work on?

Then try any of the six starter workflows (full walkthroughs in [`examples.md`](examples.md)):

### 1. Trading Card Game (TCG)
> Start with two card types, creatures and tactics. Creatures have cost, power, health, and an ability. Give each player six creatures and two tactics. Show me the smallest shield card next to the longest ability before you fill both decks.

### 2. Deck-Building Game
> Give each player a ten-card starter deck with seven copper and three blanks. Make three market piles: a two-cost draw card, a four-cost silver, and a six-cost victory card. Deal five. Purchases go to discard. End the game when the victory pile empties.

### 3. Trick-Taking Game
> Make 24 cards, ranks one to six in four suits. Deal eight each. Players must follow suit if they can. Highest card of the led suit wins; the winner leads next. Give the last trick a two-point bonus.

### 4. Board Game Prototype
> Make a route of six stops. Give each player a pawn represented by a coloured card, two delivery cards, and a score counter. On your turn, move one stop or deliver at your destination. First to three deliveries wins.

### 5. Print-and-Play Proof Sheet
> Show me our longest rules text at the actual layout proportions. Then prepare a one-of-each A4 proof sheet with crop marks so I can check readability before printing duplicates.

### 6. Multiplayer Browser Playtest
> Use our saved table setup. Prepare this revision for a three-player browser playtest and give me the link when it is ready.

---

## Available MCP Tools (20 tools)

The server exposes 20 tools covering project discovery, visual card design, rulebooks, table setup, print-and-play export, browser playtesting, and optional code-enforced game rules. See [`tools.md`](tools.md) for required arguments.

| Stage | Tools |
|---|---|
| **Discovery & guides** | `list_projects`, `read_project`, `list_templates`, `read_guide` |
| **Projects & cards** | `create_project`, `remix_template`, `create_card_type`, `update_card_type_template`, `create_card`, `update_card`, `import_cards`, `preview_cards` |
| **Rules & table setup** | `update_rulebook`, `update_table_setup` |
| **Playtest & print** | `get_playtest_link`, `get_export_link` |
| **Code-enforced rules (`Customise`)** | `customise_project`, `read_project_source`, `apply_project_changes`, `read_build_status` |

---

## Frequently Asked Questions

### Do I need to install anything locally?
No. `https://api.dreamboard.games/mcp` is a hosted Streamable HTTP MCP server with OAuth 2.0 PKCE. Studio itself also runs in the browser (with optional offline PWA install).

### Can I keep editing the cards visually after AI generates them?
Yes. Cards created over MCP use structured data tables and shared templates inside Dreamboard Studio. You can refine layout, typography, artwork, and stats visually in Studio at any time, or export an inspectable `.dreamboard` ZIP containing `cards.csv`, `project.json`, and artwork.

### How is Free Play different from Customise (rules-enforced playtesting)?
- **Free Play** gives you an instant zero-install browser table where players move cards, counters, and pieces manually — ideal for early playtests.
- **Customise** (explicitly confirmed per project) generates a deterministic TypeScript reducer and UI workspace using [`@dreamboard-games/sdk`](https://github.com/dreamboard-games/dreamboard-sdk), so rules, costs, legal moves, scoring, and Vitest regression suites are enforced by code.

### Is Dreamboard free?
Local creation, solo playtesting, editable `.dreamboard` ZIP backups, and home print-and-play PDF exports are free without an account. A free account includes 1 active cloud-synced project (up to 250 MB) with remote MCP access and Free Play rooms. The Designer plan is US$15/month for additional cloud projects, coding-agent builds, and commercial exports. Full details: [`dreamboard.games/pricing.md`](https://dreamboard.games/pricing.md).

### Does Dreamboard train AI models on my unpublished game?
No. Local projects stay on your device, cloud sync is opt-in per project, and Dreamboard does not generate artwork or train AI models on local or cloud projects.

---

## Category Guides & Links

- [Dreamboard MCP Overview](https://dreamboard.games/mcp)
- [Board Game Design with MCP](https://dreamboard.games/mcp/board-game)
- [Trading Card Game (TCG) with AI](https://dreamboard.games/mcp/trading-card-game)
- [Deck-Building Game with AI](https://dreamboard.games/mcp/deck-building-game)
- [Trick-Taking Game with AI](https://dreamboard.games/mcp/trick-taking-game)
- [Automated Playtesting & Reducer Tests](https://dreamboard.games/mcp/automated-playtesting)
- [Building Board Games with Claude Code](https://dreamboard.games/mcp/claude-code)
- [Machine-readable site summary (`llms.txt`)](https://dreamboard.games/llms.txt)
- [Public TypeScript SDK & Reference Games (`dreamboard-sdk`)](https://github.com/dreamboard-games/dreamboard-sdk)
