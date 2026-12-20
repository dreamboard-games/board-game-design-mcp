# Dreamboard stdio bridge

Use the [hosted connector](https://glama.ai/mcp/connectors/games.dreamboard/studio) for browser sign-in, automatic token renewal by your client and the full Dreamboard tool set. Use this bridge when your MCP host launches a local process and can supply its own Dreamboard OAuth access token.

## Start the bridge

From a checkout with Node.js 26 and pnpm 10, run `pnpm install --prod --frozen-lockfile --ignore-scripts`. Configure your client to launch `node` with the absolute path to `bridge/stdio.ts` as its only argument. Keep stdout reserved for MCP messages.

For Docker, build from the repository root and run with stdin open.

```sh
docker build -t dreamboard-stdio .
docker run --rm -i --network none dreamboard-stdio
```

The offline command supports `initialize` and `tools/list`. Both read the bundled [tool definitions](bridge/tools.json) without contacting Dreamboard. To browse the definitions, use your client's tool browser. Running even a read-only tool such as `list_templates` requires sign-in.

## Connect one user

Have a trusted host obtain a short-lived OAuth access token for resource `https://api.dreamboard.games/mcp` and scope `dreamboard`. Supply it through the process environment as `DREAMBOARD_ACCESS_TOKEN`. For Docker with the variable already set by the host, use `docker run --rm -i -e DREAMBOARD_ACCESS_TOKEN dreamboard-stdio`. Never paste tokens into prompts, command arguments, build settings, images or versioned configuration.

Use one isolated process per user. Anyone with access to that process can invoke its tools with that user's permissions. The bridge does not open a login window, store tokens on disk or perform token refresh. Restart with a fresh access token on expiry. If your client cannot supply one, use the hosted connector.

The first authorized call connects over Streamable HTTP to Dreamboard. Only the selected tool name and its arguments are forwarded as the call. Dreamboard checks the token, permissions and saved revision on the server. The bridge never automatically retries an edit.

## Try a workflow

1. Run `list_templates` with `{}`, then `read_template` with a returned template ID. Ask before copying it with `remix_template`, or start blank with `create_project`.
2. Use `list_projects` and `read_project` to find a synced project and its saved revision. Use `read_guide` for examples. Some guides also describe tools available only through the full hosted connector.
3. Preview card faces with `preview_cards`. Use `create_card` or `update_card` for individual cards and `update_card_type_template` for the design shared across cards.
4. Edit the draft with `update_rulebook` and arrange the starting table with `update_table_setup`. Ask before preparing a playtest with `get_playtest_link`. Use `get_export_link` to open the browser's PDF settings.

## Maintain the catalog

Install development dependencies with `pnpm install --frozen-lockfile` and run `pnpm check`. To update the existing tool definitions, supply a valid access token through the environment and run `pnpm refresh:tools`. This reads the hosted tool list without invoking any tools. Review changes to descriptions, input schemas and annotations before release. Additional tools require an explicit catalog change.
