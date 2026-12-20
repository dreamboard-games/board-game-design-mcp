# Dreamboard stdio bridge

Use the [hosted connector](https://glama.ai/mcp/connectors/games.dreamboard/studio) for browser sign-in, automatic token renewal by your client and the full Dreamboard tool set. Use this bridge to explore public examples without an account or connect a stdio host that can supply its own Dreamboard OAuth access token.

## Start the bridge

From a checkout with Node.js 26 and pnpm 10, run `pnpm install --prod --frozen-lockfile --ignore-scripts`. Configure your client to launch `node` with the absolute path to `bridge/stdio.ts` as its only argument. Keep stdout reserved for MCP messages.

For Docker, build from the repository root and run with stdin open. Add `--network none` for offline use.

```sh
docker build -t dreamboard-stdio .
docker run --rm -i dreamboard-stdio
```

## Try the bridge without an account

The bridge exposes all 15 [tool definitions](bridge/tools.json). Try these calls in your MCP client or a Glama Inspector session running the stdio bridge.

| Tool | Arguments | Result |
| --- | --- | --- |
| `list_templates` | `{}` | Browse available starter templates with cover links. |
| `read_template` | `{"template_id":"kitbitz-creatures"}` | Explore 36 cards, their properties, preview links and credits. |
| `read_guide` | `{"topic":"design"}` | Plan a small playtest and see the available table edits. |
| `read_guide` | `{"topic":"design","operation":"put_counter"}` | Inspect the input schema for a score counter. |

Without a token, the first `list_templates` or `read_template` call fetches `https://dreamboard.games/generated/catalog/templates-v1.json`. The bridge checks again on the first template call after five minutes. It sends no tool arguments or credentials. Category filtering and template selection happen locally. Opening preview links requires internet access.

If the request fails, exceeds three seconds or returns invalid data, the bridge keeps the last valid catalog in memory. On a cold start it uses the bundled templates. It retries on the first template call after 30 seconds. The text result identifies the catalog in use. Tool discovery and `read_guide` work locally. The remaining tools require sign-in, including listing projects and remixing a template.

To make your own copy on Glama, open the [hosted connector](https://glama.ai/mcp/connectors/games.dreamboard/studio), choose **Try in Browser** and select **Authenticate**. Run `read_template` again for the live version and its current `sourceDigest` before using `remix_template`.

## Connect one user

Have a trusted host obtain a short-lived OAuth access token for resource `https://api.dreamboard.games/mcp` and scope `dreamboard`. Supply it through the process environment as `DREAMBOARD_ACCESS_TOKEN`. For Docker with the variable already set by the host, use `docker run --rm -i -e DREAMBOARD_ACCESS_TOKEN dreamboard-stdio`. Never paste tokens into prompts, command arguments, build settings, images or versioned configuration.

Use one isolated process per user. Anyone with access to that process can invoke its tools with that user's permissions. The bridge does not open a login window, store tokens on disk or perform token refresh. Restart with a fresh access token on expiry. If your client cannot supply one, use the hosted connector.

With a token, every tool call uses live Dreamboard data over Streamable HTTP, including the three public examples. An expired or rejected token returns an error without falling back to the snapshot. Only the selected tool name and its arguments are forwarded as the call. Dreamboard checks the token, permissions and saved revision on the server. The bridge never automatically retries an edit.

## Try a workflow

1. Run `list_templates` with `{}`, then `read_template` with a returned template ID. Ask before copying it with `remix_template`, or start blank with `create_project`.
2. Use `list_projects` and `read_project` to find a synced project and its saved revision. Use `read_guide` for examples. Some guides also describe tools available only through the full hosted connector.
3. Preview card faces with `preview_cards`. Use `create_card` or `update_card` for individual cards and `update_card_type_template` for the design shared across cards.
4. Edit the draft with `update_rulebook` and arrange the starting table with `update_table_setup`. Ask before preparing a playtest with `get_playtest_link`. Use `get_export_link` to open the browser's PDF settings.

## Maintain the catalog

Install development dependencies with `pnpm install --frozen-lockfile` and run `pnpm check`. To update the existing tool definitions, supply a valid access token through the environment and run `pnpm refresh:tools`. This reads the hosted tool list without invoking any tools. The bridge keeps its own top-level descriptions and accepts category names from the current catalog. Review input schemas, descriptions and annotations against the available tools before release. Additional tools require an explicit catalog change.

Studio publishes the catalog as part of its site build. Adding, changing or removing published templates requires no bridge release. The [bundled templates](bridge/demo/templates.json) are a fallback for offline use. When refreshing this fallback for a release, review the public feed’s `templates` array and retain its attribution and license details. Artwork stays at its source. Review the [short guides](bridge/demo/guides.json) alongside tool schema changes and run `pnpm check`.
