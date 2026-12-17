<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `get_connector_setup_url` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

- The imported ACTES app keeps its existing TanStack Start structure and destination-generated Lovable Cloud clients; preserve the target project's pinned TanStack versions during future migrations. Why: source project settings and dependency upgrades must not overwrite the active backend connection.

- Customer and bot documents share quote-derived snapshots and document generators; delivery state lives in Lovable Cloud and n8n owns persistent waits. Why: prevent cross-customer files, duplicate sends and browser-dependent timers.
- Product-document assembly enriches approved-source metadata with source model profiles and uses verified manufacturer datasheets only for source gaps; never fetch a caller-supplied URL. Why: tolerate naming differences without substituting unsafe products or enabling arbitrary server requests.

- Follow `docs/IMPORT-GUIDE.md` and `docs/SETUP-REQUIREMENTS.json` for destination setup; request connector links and missing secrets through platform cards, never copy source credentials. Why: repository imports cannot transfer workspace access or prove provider readiness.
