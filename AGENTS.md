<!-- LOVABLE:BEGIN -->

> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

<!-- LOVABLE:END -->

- The app is Novalestic Jewellers, a public jewellery storefront implemented in `src/novalestic/`. Its views are selected by `ShopContext`; prices are in PKR and the cart is browser-local.
- Storefront policy copy in `PolicyView.tsx` states only business facts the owner has confirmed; where a fact is unconfirmed the wording stays honest ("confirmed for your order") instead of inventing a number or promise. Why: those pages are customer-facing terms.

- Admin access: `/admin` is client-only, signs in with Google via Supabase Auth, and checks the `admin` role through `has_role`; roles live only in `user_roles`, granted to the owner emails (arslankalri@gmail.com and novalestic1@gmail.com) by a signup trigger. Why: keeps privileges server-verified and out of user-editable data.
- Catalogue and shop contact details live in Supabase (`products`, single-row `site_settings`) and are edited from `/admin`; the storefront reads them through `src/novalestic/data/publishedProducts.ts`. Product photos are in a private bucket served via long-lived signed URLs because public buckets are blocked.
- Guests are identified by a random browser-held UUID (no auth account); guest data is read/written only via the guest_save/guest_load security-definer RPCs, and product_events is insert-only for visitors, readable only by admins. Why: avoids anonymous sign-ups while keeping guest data private.
- Necklace previews inspect existing image alpha in the browser, prefer the selected product's cutout then its listing photo, and keep a manual image visible when tracking is unavailable. Why: prevents empty try-on previews without pretending to segment opaque photos or sending camera footage elsewhere.
