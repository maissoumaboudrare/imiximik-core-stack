import { authConfigured } from "@/lib/auth";
import { metadataFor, structuredData } from "@/lib/seo";
import { homePage } from "@/lib/site-content";

export const dynamic = "force-dynamic";

export function generateMetadata() {
  return metadataFor(homePage);
}

export default function Home() {
  const configured = authConfigured();
  const jsonLd = structuredData(homePage);
  return <main id="main">
    {jsonLd && <script type="application/ld+json" dangerouslySetInnerHTML={{
      __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
    }} />}
    <h1>{homePage.seo.title}</h1>
    <p>{homePage.seo.description}</p>
    {configured ? <>
      <section aria-labelledby="access">
        <h2 id="access">Account access</h2>
        <form action="/login" method="post">
          <label htmlFor="email">Email address</label>
          <input id="email" name="email" type="email" required autoComplete="email" maxLength={254} />
          <button>Send sign-in code</button>
        </form>
        <form action="/auth/confirm" method="post">
          <label htmlFor="confirm-email">Email address for confirmation</label>
          <input id="confirm-email" name="email" type="email" required autoComplete="email" maxLength={254} />
          <label htmlFor="token">Six-digit code</label>
          <input id="token" name="token" required inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" />
          <button>Confirm sign-in</button>
        </form>
        <form action="/auth/logout" method="post"><button>Sign out</button></form>
        <p><a href="/account">Account status</a> · <a href="/admin">Admin summary</a></p>
      </section>
      <section aria-labelledby="privacy">
        <h2 id="privacy">Optional analytics</h2>
        <p>Enable the daily activity counter before recording a visit.</p>
        <form action="/api/analytics" method="post">
          <button name="action" value="enable">Enable analytics</button>
          <button name="action" value="disable">Disable analytics</button>
          <button name="action" value="record">Record this visit</button>
        </form>
      </section>
      {process.env.STRIPE_PRICE_ID && <form action="/api/checkout" method="post"><button>Open checkout</button></form>}
    </> : <p>Local preview. Configure PostgreSQL and SMTP to enable account features.</p>}
  </main>;
}
