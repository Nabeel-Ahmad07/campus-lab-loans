# Rendering decisions

Nabeel Ahmad, FA23-BCS-140. Variant 0 (140 ends in 0, and 0 mod 4 = 0): lab equipment and loans.

| Page | Strategy | Reason |
|---|---|---|
| `/` | SSG (`force-static`) | The text is the same for everyone and does not depend on the API, so it is built once and served from the CDN. The tool board inside it is a small Client Component because it reacts to clicks and dragging. |
| `/resources` | SSR (`force-dynamic`, `cache: "no-store"`) | The result depends on `page`, `q` and `category`, and unit counts change with every loan. A cached list could show units that are already gone. |
| `/resources/[id]` | ISR (`revalidate = 60`, `generateStaticParams`) | The description rarely changes, so a cached page is right. It is rebuilt at most once a minute. A new loan or a returned one also calls `revalidateTag("resource-<id>")`, so the unit count does not wait for that minute. |
| `/dashboard` | Client Component (TanStack Query) inside a dynamic server page | The list belongs to one user and changes while the page is open: optimistic add, rollback, and a refresh every 20 seconds to pick up approvals. That needs client state. |
| `/staff` | SSR (`force-dynamic`) | Private, live data. The server checks the role again before it reads any loan, and nothing is cached. |
| `/login` | SSG with a Client Component form | The page is identical for every visitor. Only the form needs state. |
| `/no-access` | SSG | Fixed text. |

## Related choices

- **Server Components by default.** `"use client"` appears only where there is state, an event handler or a browser API.
- **The navigation bar reads the session in the browser.** Reading the cookie in the shared layout would make every page dynamic and remove SSG and ISR.
- **The browser never calls the API directly.** It calls route handlers in `src/app/api`, which add the token. The API token stays in the encrypted session cookie and is not part of the session the browser can read.
- **The role is checked three times for staff data:** in the middleware, again in the staff page or route handler, and again in the API.
- **"Not enough units" is decided by the API only.** The form does not block a large number, because someone else may take the last unit while the form is open. The API answers 409 and the form shows its message.
