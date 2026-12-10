# Running and hosting the stack

## Local Supabase

With the Supabase CLI and a Docker-compatible runtime installed, run `supabase start` from the repository root. Read the API URL and the publishable or legacy anon key from `supabase status`. Store those values in `.env.local` as `SUPABASE_URL` and `SUPABASE_PUBLISHABLE_KEY`. For optional service RPCs use the local secret or legacy service-role key. Restart Next.js.

Open the local mail viewer at the URL printed by `supabase status`. Request a code from the app and submit the code with the same email address. To grant admin privileges, use the local SQL console as the database operator and insert the test account UUID into `core.admins(actor)`. Delete its membership row to revoke the role. The app exposes a read-only admin summary.

## Hosting

For a Vercel preview, import the product repository, set Node.js 24 and set the trusted HTTPS `APP_ORIGIN` to the canonical preview URL. Use separate preview Supabase credentials. Apply migrations with the Supabase CLI after reviewing and confirming the linked project. Configure the confirmation and magic-link templates from `supabase/templates/otp.html` in Supabase Auth. Match the six-digit code and ten-minute expiry. Supabase Auth handles email delivery. For a hosted rollout use authenticated custom SMTP, configure provider limits and protect public sign-up.

Stripe requires a test key (including keys from temporary claimable sandboxes), a one-time test Price and the webhook signing secret for `/api/stripe`. Subscribe to `checkout.session.completed` and `checkout.session.async_payment_succeeded`. Supply `SUPABASE_SECRET_KEY` to enable service calls. Checkout needs network calls to Stripe even in test mode. Use a separate Stripe test environment per product and change the metadata application marker at both the checkout and webhook edge. Reserve the live configuration for an explicitly authorized rollout.

AI is enabled with `OPENAI_API_KEY`, `OPENAI_MODEL` and the server Supabase key. Requests can incur charges. Use Node 24 and an approved model with the Responses API. Output is text and uses no tool calls. Failed provider attempts consume a quota slot.

## Portability

Build with `npm ci --ignore-scripts && npm run build` and serve with `npm start` in a Node environment. Bind via `HOSTNAME` and `PORT`. Put TLS and request timeouts at the reverse proxy. Preserve the raw UTF-8 Stripe body and the signature header. The standalone start script bundles static assets alongside the generated server.

`lib/ai.ts` exposes the text generator interface. `lib/billing.ts` constructs the Stripe client and the checkout and webhook routes define Stripe's contract. `lib/supabase.ts` owns the session and service adapters. PostgreSQL uses native constraints and locks; Supabase additionally provides `auth.users`, `auth.uid()`, Auth and its HTTP RPC layer. For plain PostgreSQL, supply an authenticated identity mapping and an app-side RPC adapter, preserving grants and identity verification. SMTP can be swapped through Supabase Auth settings. Analytics is first-party SQL.
