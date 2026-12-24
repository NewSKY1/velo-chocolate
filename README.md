# VELŌ Chocolate

A concept online shop for a premium chocolate brand inspired by Ghana's cocoa heritage. Designed and built by Shem Abaale.

This is a portfolio project. No orders or payments are taken.

## What it does

- Animated opening, from cocoa pod to finished bar
- Realistic Classic and Reserve bars, rendered in Blender, that peel open, turn and snap as you scroll
- 24 products in four collections, with search, filters and sorting
- Cards that open into a full panel, then fly into the bag
- Create your own bar: chocolate, up to three pairings and a name on the wrapper, shown live in 3D
- Build your own box of twelve chocolates
- Our Story, told by scrolling from pod to bar
- Prices in dollars or cedis (fixed demo rate)
- Bag, wishlist and checkout with Paystack (Mobile Money or card) or cash. Discount code `VELO10`
- Accounts by email or Google. Apple can be switched on later (`apple` in `js/config.js`)
- Seller, rider and admin pages, shown only to people with those roles
- Order tracking, with a PIN the rider needs to complete a delivery
- WhatsApp and phone contact, and ordering by WhatsApp
- Works on phones, tablets and laptops, with keyboard and reduced-motion support

## Files

| Path | What it holds |
| --- | --- |
| `index.html` | The home page and the frame for every other page |
| `css/site.css` | All styles |
| `js/catalog.js` | Products, prices, pairings and Journal articles. Edit this to change the shop |
| `js/config.js` | Phone number, database address and the test shop switch |
| `js/shop.js` | Bag, cards, product pages and builders |
| `js/account.js` | Sign in, customer account, checkout and order tracking |
| `js/admin.js` | The separate workspace for admin, sellers and riders |
| `js/motion.js` | Opening, hero, drips, story and the scrolling 3D bar |
| `js/velo3d.js`, `js/velomesh.js` | The live 3D bar you can turn and design |
| `img/seq/` | The frames of the unwrapping animation |
| `img/p/` | Product pictures |
| `supabase/` | The database rules and the Paystack function |

## Built with

HTML, CSS and JavaScript, with GSAP for scroll animation, three.js for live 3D and Supabase for accounts and orders. There is no build step.

## Accounts and payments

Real accounts work only on the addresses listed in `js/config.js`. Anywhere else, or with `?demo` in the address, the site shows a preview that keeps accounts and orders in that browser only.

Prices, discounts and totals are worked out in the database, never in the browser. Only an admin can give someone a role. An order counts as paid only after Paystack confirms the amount.

To switch things on, in Supabase:

1. Authentication, URL Configuration: set the Site URL to the live address below.
2. Authentication, Sign In / Providers: add Google, and Apple if you have an Apple developer account.
3. Authentication, Emails: add your own email sender (SMTP) before customers sign up by email.
4. Edge Functions, Secrets: add `PAYSTACK_SECRET_KEY`. Start with a test key.
5. In Paystack, set the webhook address to `https://ehswpiilggeidzdultfr.supabase.co/functions/v1/paystack`.

Never put a secret key in this repository.

## Live site

https://newsky1.github.io/velo-chocolate/
