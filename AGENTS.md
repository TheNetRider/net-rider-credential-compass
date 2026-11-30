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

## Project rules

- Routing is TanStack Router file routes (the template's fixed router); do not add react-router. Why: the stack supports only this router.
- Public visitors reach certificate data only through the `verify_certificate` database function, which returns active certificates only and nothing else. Never add a public read policy on `certificates`. Why: failed lookups must not reveal whether a number is missing, pending or revoked.
- Administrator rights live in `public.user_roles` (checked with `has_role`), never on `profiles`. Why: a role column on a user-editable table allows privilege escalation.
- An account becomes an administrator only when its confirmed email is in `public.admin_allowlist` (a trigger on sign-up/confirmation grants the role). Public sign-up is turned off. Why: nobody may register themselves as an administrator.
- Admin pages live under `src/routes/_authenticated/admin/` and read/write through the browser client in `src/lib/certificate-queries.ts`, so database row-level security is the enforcement point. Why: one place decides access, and a hidden URL is not security.
- Certificate validation rules live in `src/lib/certificates.ts` and are mirrored by database constraints; change both together. Why: the database must reject what the form rejects.
- `certificates` changes are recorded by the `certificates_audit` trigger into `certificate_audit_log`; do not write audit rows from app code. Why: history must not depend on the client.
- Sign-in page is `/admin/login` (not `/auth`). Why: the owner asked for that address.
