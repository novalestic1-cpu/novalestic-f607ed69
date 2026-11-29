# NOVALESTIC JEWELLERS

This repository contains the public Novalestic jewellery storefront and its admin panel.

## Current state

- The public storefront covers the home page, catalogue and category views, product detail, local cart, saved pieces, contact page and policy pages.
- Products and shop contact details live in Supabase (`products`, single-row `site_settings`) and are managed from `/admin`; the storefront reads them through `src/novalestic/data/publishedProducts.ts`. Photos are stored in a private bucket and served through long-lived signed URLs because public buckets are blocked on this project.
- `/admin` is client-only and signs in with Google. Access is granted only through the `admin` role in `user_roles`, checked server-side; the signup trigger grants it to the owner's email address.
- Guests are identified by a random browser-held UUID with no auth account. Guest cart, saved pieces and visitor activity are written through the `guest_save` / `guest_load` functions and read back only by admins, and the Analytics tab in the admin panel summarises views, saves, cart additions and WhatsApp enquiries.
- The necklace try-on opens with the selected product's own image, uses automatic tracking only when that image has a transparent background, and keeps manual size and placement controls available.
- The shopping cart is browser-local and checkout opens a WhatsApp enquiry; the site does not take payment or save an order. Payment is arranged off-site by bank or mobile transfer, or cash on delivery where the courier supports the area.
- Business terms published on the site: delivery across Pakistan with charges confirmed per order, returns within the window stated on the returns page, and no bespoke or made-to-order work.
- The legacy admin portal and its original catalogue tables were retired and are not part of this codebase.

Do not accept real online orders until persistent order handling and any payment integration are implemented and tested.

## Development

This project uses Bun:

```sh
bun install
bun run dev
bun run test
bun run lint
bun run build
```

This change does not publish the production site. Deploys are built from GitHub and hosted on Cloudflare; environment variables are listed in `.env.example`.
