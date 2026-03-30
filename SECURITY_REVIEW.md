# ToolFlow Security Review

## Covered

- Client form validation for tools and settings
- HTTPS-only URL validation for saved tools
- No hardcoded API keys or Supabase secrets
- Server-side extension sync validation with Zod
- Hashed extension sync token storage design
- Supabase row-level security policies for user-owned data
- Service-role usage limited to server routes

## Important safeguards

- The Chrome extension stores only configuration and aggregated daily domain usage.
- The extension does not capture page content, keystrokes, or screenshots.
- Sync tokens are hashed before storage in Supabase.
- Public client keys are separated from server-only service credentials.

## Follow-up recommendations before launch

1. Add rate limiting to `/api/extension/sync` and `/api/extension/token`
2. Add CSRF review for any future cookie-authenticated mutation routes
3. Add audit logging for sync token rotation
4. Encrypt especially sensitive profile settings if your product scope expands
5. Run `npm audit`, linting, and a production build in CI
