# Dreamboard stdio bridge

Use the [hosted connector](https://glama.ai/mcp/connectors/games.dreamboard/studio) for browser sign-in, automatic token renewal by your client and the full Dreamboard tool set. Use this bridge to explore public examples without an account or connect a stdio host that can supply its own Dreamboard OAuth access token.

## Start the bridge

From a checkout with Node.js 26 and pnpm 10, run `pnpm install --prod --frozen-lockfile --ignore-scripts`. Configure your client to launch `node` with the absolute path to `bridge/stdio.ts` as its only argument. Keep stdout reserved for MCP messages.

For Docker, build from the repository root and run with stdin open.

```sh
docker build -t dreamboard-stdio .
docker run --rm -i --network none dreamboard-stdio
```

## Try the bridge without an account

The offline command exposes all 15 [tool definitions](bridge/tools.json). Try these calls in your MCP client or a Glama Inspector session running the stdio bridge.

| Tool | Arguments | Result |
| --- | --- | --- |
| `list_templates` | `{}` | Browse 14 starter templates with cover links. |
| `read_template` | `{"template_id":"kitbitz-creatures"}` | Explore 36 cards, their properties, preview links and credits. |
| `read_guide` | `{"topic":"design"}` | Plan a small playtest and see the available table edits. |
| `read_guide` | `{"topic":"design","operation":"put_counter"}` | Inspect the input schema for a score counter. |

These calls read a snapshot packaged with the bridge. The bridge makes no network requests without a token. Opening a preview link in a browser requires internet access. The remaining tools require sign-in, including listing projects and remixing a template.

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

Install development dependencies with `pnpm install --frozen-lockfile` and run `pnpm check`. To update the existing tool definitions, supply a valid access token through the environment and run `pnpm refresh:tools`. This reads the hosted tool list without invoking any tools. The bridge keeps its own top-level descriptions. Review input schemas, descriptions and annotations against the available tools before release. Additional tools require an explicit catalog change.

The [template snapshot](bridge/demo/templates.json) contains curated template metadata and links. To update it, compare the live `list_templates` results with the snapshot, then review `read_template` for each changed template. Keep the public card definitions, previews, digests and credits. Exclude nonpublic URLs, project data and credentials. Artwork remains at its source and each template carries its own attribution and license details. Review the [short guides](bridge/demo/guides.json) alongside changes to the tool schemas. Run `pnpm check` after either update.
