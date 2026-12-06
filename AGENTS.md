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
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Game
- The game is a prebuilt bundle in public/game; after editing, rename changed chunks (and update imports) so browsers drop cached copies (from the original repo); edit those JS files directly. Why: no original source exists.
- Models over 9 MB live in Lovable Assets (src/assets/game) and the bundle points at their URLs. Why: large files can't be stored in the repo.
- NPC steering and collision safety run locally every frame; the server-side AI route only supplies periodic high-level lane and pace suggestions, which local safety may reject. Why: steering must stay immediate and available when model calls fail.
- The traffic model key `bmw` (spawned as `bmw-m3`) now loads the McLaren Senna (public/game/media/mclaren-senna-traffic.glb); the playable BMW M4 (`m4-competition`) is separate. Why: user replaced only the NPC BMW.
- Traffic batches with split wheels (`userData.wheel`) spin them per car via `trafficWheels`/`setTrafficWheels` in render3d. Why: instanced traffic meshes otherwise freeze wheels and drop their offsets.
- The Revuelto's in-cabin dash screens (`revDash`) are not created. Why: user asked to remove the floating radar screen and interior speedometer; the HUD speedometer stays.
