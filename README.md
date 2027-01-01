<div align="center">

# Dreamboard Studio MCP

**Turn a game idea into editable cards, print-and-play PDFs and a browser playtest table.**

[![MCP Registry](https://img.shields.io/badge/MCP_Registry-games.dreamboard%2Fstudio-B85F43)](https://registry.modelcontextprotocol.io/v0.1/servers?search=games.dreamboard/studio)
[![Dreamboard connector quality and health on Glama](https://glama.ai/mcp/connectors/games.dreamboard/studio/badges/score.svg)](https://glama.ai/mcp/connectors/games.dreamboard/studio)
[![Works with](https://img.shields.io/badge/works_with-Claude_%7C_ChatGPT_%7C_Claude_Code_%7C_Cursor-332E2A)](#quickstart)
[![License: MIT](https://img.shields.io/badge/license-MIT-332E2A)](LICENSE)

[Quickstart](#quickstart) · [Play Overtrick](https://dreamboard.games/games/overtrick) · [Try on Glama](https://glama.ai/mcp/connectors/games.dreamboard/studio) · [Guides](https://dreamboard.games/mcp) · [TypeScript SDK](https://github.com/dreamboard-games/dreamboard-sdk)

<br />

<a href="https://dreamboard.games/mcp">
  <img src="assets/dreamboard-mcp-demo.gif" width="960" alt="Screen recording: one prompt in Claude creates six illustrated creature cards in Dreamboard Studio in 2 minutes 28 seconds, previews them in the chat, tidies the layout in one follow-up, exports a print-and-play PDF with crop marks and card backs, and opens a browser playtest table." />
</a>
<br />
<sub>One prompt in Claude, recorded live and sped up — six playable cards in 2 min 28 s, layout tidied in one follow-up.</sub>

</div>

<br />

**Hosted remote endpoint:** `https://api.dreamboard.games/mcp` (Streamable HTTP + OAuth 2.0 PKCE — nothing to install, no API key).

---

## Quickstart

### Claude Code

Install the plugin (adds the MCP server and tabletop design skill):

```text
/plugin install dreamboard --marketplace dreamboard-games/dreamboard-sdk
```

Or add only the remote server:

```sh
claude mcp add --transport http dreamboard https://api.dreamboard.games/mcp
```

### Claude (claude.ai and Claude Desktop)

Open **Settings → Connectors → Add custom connector**, enter `https://api.dreamboard.games/mcp`, click **Add** and sign in. ([Setup guide](https://dreamboard.games/connect/claude))

### ChatGPT

Install the [Dreamboard plugin in ChatGPT](https://chatgpt.com/plugins/plugin_asdk_app_6afd8861b9d48191bc70002a782615f1) and sign in to Dreamboard. ([Setup guide & manual MCP](https://dreamboard.games/connect/chatgpt))

### LobeHub

Open [Dreamboard Studio on LobeHub](https://lobehub.com/mcp/dreamboard-games-board-game-design-mcp) and choose **Use in LobeHub**. You can also add `https://api.dreamboard.games/mcp` as an HTTP server under **Settings → Connectors**. Enable Dreamboard in **Agent Settings → Connectors** and sign in to Dreamboard when prompted.

Try a read-only request first. It uses `list_templates` without opening or changing a project.

> Show me three Dreamboard starter decks. Compare their card counts and suggest one I could teach in five minutes.

<details>
<summary><strong>Cursor, Codex, VS Code, Gemini CLI, Antigravity &amp; Glama</strong></summary>

#### Cursor
Add to `~/.cursor/mcp.json` or `.cursor/mcp.json` (or copy [`.mcp.json`](https://github.com/dreamboard-games/board-game-design-mcp/blob/main/.mcp.json)):

```json
{
  "mcpServers": {
    "dreamboard": {
      "url": "https://api.dreamboard.games/mcp"
    }
  }
}
```

#### Codex
```sh
codex plugin marketplace add dreamboard-games/dreamboard-sdk
codex plugin add dreamboard@dreamboard-games
```

#### VS Code / GitHub Copilot Chat
Run **MCP: Add Server** → **HTTP** → `https://api.dreamboard.games/mcp` (named `dreamboard`), or add `.vscode/mcp.json`:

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

#### Gemini CLI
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

#### Antigravity
Install the plugin (adds both the remote MCP server and the Dreamboard tabletop design skill):

```sh
agy plugin install https://github.com/dreamboard-games/board-game-design-mcp
```

Or add only the remote server to `~/.gemini/config/mcp_config.json`:

```json
{
  "mcpServers": {
    "dreamboard": {
      "url": "https://api.dreamboard.games/mcp"
    }
  }
}
```

#### Glama (try in browser)
1. Open the [Dreamboard connector on Glama](https://glama.ai/mcp/connectors/games.dreamboard/studio) and choose **Try in Browser**.
2. In MCP Inspector, select **Authenticate** and sign in to Dreamboard.
3. Run `list_templates` with `{}` to browse starter games without touching your projects.

</details>

**Trying the [stdio bridge](https://github.com/dreamboard-games/board-game-design-mcp/blob/main/bridge.md) without an account?** Run `list_templates` with `{}`, then `read_template` with `{"template_id":"kitbitz-creatures"}` to explore a 36-card trick-taking deck. Try `read_guide` with `{"topic":"design"}` to plan your first playtest. The bridge checks Studio’s public template catalog automatically, with bundled examples for offline use. Guides are local. Sign in through the hosted connector above to remix a deck or work on your projects.

---

## What it builds

The recording above started from one prompt in Claude (artwork picked from the free CC0 Kitbitz collection — Dreamboard doesn't generate art):

> Use Dreamboard to make a small creature card game. Creatures have cost, power, health, an ability and illustrated artwork. Make six creatures and show me the cards.

<table>
  <tr>
    <td align="center" width="33%">
      <img src="assets/preview-cards.png" alt="Dreamboard card previews rendered inside a Claude chat" />
      <br />
      <sub><strong>1. Proof in chat</strong> — real card faces on a shared, editable Studio template.</sub>
    </td>
    <td align="center" width="33%">
      <img src="assets/print-and-play.png" alt="Print-and-play PDF pages with crop marks and matching card backs" />
      <br />
      <sub><strong>2. Print-and-play PDF</strong> — duplex sheets with bleed, crop marks and card backs.</sub>
    </td>
    <td align="center" width="33%">
      <img src="assets/playtest.jpg" alt="Dreamboard Free Play browser table with deck, battlefield and hand" />
      <br />
      <sub><strong>3. Instant browser table</strong> — zero-install multiplayer Free Play link.</sub>
    </td>
  </tr>
</table>

See [`examples.md`](https://github.com/dreamboard-games/board-game-design-mcp/blob/main/examples.md) for six full starting workflows (TCG, deck-building, trick-taking, board prototypes, proof sheets and multiplayer playtesting).

### Code-enforced rules (Customise)

Free Play lets players move cards and apply rules by hand. When a prototype is ready for enforced rules, confirm **Customise** to build the game in TypeScript with [`@dreamboard-games/sdk`](https://github.com/dreamboard-games/dreamboard-sdk) — enforcing legal moves, turn order, scoring and bots with Vitest reducer tests.

[**Play Overtrick in your browser**](https://dreamboard.games/games/overtrick) (solo against bots, no sign-in) — a trick-taking and deck-building game designed in Studio and built with Customise. For open-source SDK code, see the [Hearts](https://github.com/dreamboard-games/dreamboard-sdk/tree/main/examples/reference-games/hearts) and [Hex](https://github.com/dreamboard-games/dreamboard-sdk/tree/main/examples/reference-games/hex-network-trading) reference games.

<a href="https://dreamboard.games/games/overtrick">
  <img src="assets/overtrick-customise.webp" width="720" alt="Overtrick running in Dreamboard with code-enforced rules: Round 2/6, Trick 2/8, Led spades, Trump spades, bid trackers for four seats, bot opponents and legal-play prompts." />
</a>

---

## Why an MCP server?

| Capability | Chat-only AI / artifacts | Manual VTT sandbox | Dreamboard Studio MCP |
|---|---|---|---|
| **Editable cards & proofing** | Regenerates from scratch on edits | External spreadsheet / uploads | Shared templates, `cards.csv` / `.dreamboard` ZIP, inline `preview_cards` |
| **Print-and-play PDF** | Manual formatting | External tool | Proof sheets & duplex PDFs with bleed and crop marks (`get_export_link`) |
| **Playtesting & rules** | Single-player web artifact | Desktop client, manual rules | Browser Free Play (`get_playtest_link`) + optional TypeScript rules & Vitest (`Customise`) |
| **Ownership** | Trapped in chat history | Proprietary save | Offline-capable Studio, editable `.dreamboard` ZIP backups, no model training |

---

## Tools

The hosted server exposes tool names and input schemas before sign-in. Running a tool requires Dreamboard OAuth. See the required arguments in [`tools.md`](https://github.com/dreamboard-games/board-game-design-mcp/blob/main/tools.md).

| Stage | Tools |
|---|---|
| **Discovery & guides** | `list_projects`, `read_project`, `list_templates`, `read_guide` |
| **Projects & cards** | `create_project`, `remix_template`, `create_card_type`, `update_card_type_template`, `create_card`, `update_card`, `import_cards`, `preview_cards` |
| **Rules & table setup** | `update_rulebook`, `update_table_setup` |
| **Playtest & print** | `get_playtest_link`, `get_export_link` |
| **Code-enforced rules** | `customise_project`, `read_project_source`, `apply_project_changes`, `read_build_status` |

---

## FAQ

- **How is Free Play different from Customise?** Free Play is an instant browser table where players enforce rules by hand. Customise is an opt-in step that converts a project to TypeScript with `@dreamboard-games/sdk` so costs, legal plays, scoring and bots are enforced by code and covered by Vitest tests.
- **Is Dreamboard free?** Local creation, solo playtesting, editable `.dreamboard` ZIP backups and home print-and-play PDFs are free with no account. A free account adds 1 cloud-synced project (250 MB), remote MCP access and Free Play rooms. The Designer plan is US$15/month ([pricing](https://dreamboard.games/pricing.md)).
- **Does Dreamboard generate AI art or train on my games?** No. Assistants pick from human-made CC0/CC-BY collections or use your own uploads. Local projects stay on your device, cloud sync is opt-in per project, and Dreamboard does not train AI models on your work.
- **Do I need to install anything?** No — the MCP server is hosted with OAuth sign-in, and Studio runs in the browser (with optional offline install).

---

## Guides and links

- **Workflow guides:** [MCP overview](https://dreamboard.games/mcp) · [Board games](https://dreamboard.games/mcp/board-game) · [Trading card games](https://dreamboard.games/mcp/trading-card-game) · [Deck-building](https://dreamboard.games/mcp/deck-building-game) · [Trick-taking](https://dreamboard.games/mcp/trick-taking-game) · [Automated playtesting](https://dreamboard.games/mcp/automated-playtesting) · [Claude Code](https://dreamboard.games/mcp/claude-code)
- **Live demos & SDK:** [Play finished games](https://dreamboard.games/games) · [TypeScript SDK & reference games](https://github.com/dreamboard-games/dreamboard-sdk) · [`llms.txt`](https://dreamboard.games/llms.txt)
- **Directories:** [MCP Registry](https://registry.modelcontextprotocol.io/v0.1/servers?search=games.dreamboard/studio) · [Glama](https://glama.ai/mcp/connectors/games.dreamboard/studio) · [TensorBlock MCP Index](https://www.tensorblock.co/mcp/servers/github-dreamboard-games-board-game-design-mcp-f89891e7)

[![MCP Badge](https://lobehub.com/badge/mcp/dreamboard-games-board-game-design-mcp)](https://lobehub.com/mcp/dreamboard-games-board-game-design-mcp)
