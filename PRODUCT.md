# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

React + TypeScript + Vite + Tailwind CSS + React Router + Supabase (`@supabase/supabase-js`)

## Users

- **Primary shoppers:** Value-conscious gadget buyers, students, remote/BPO workers, and small business or school procurement leads across Davao City and Mindanao looking for authentic, on-hand laptops, desktop PC sets, monitors, smart TVs, printers, and peripherals at direct supplier prices.
- **Store administrators:** L & A Davao HQ staff managing live product inventory, stock status (`In Stock` / `Sold Out`), categories, branch locations, and public inquiry settings.

## Product Purpose

L & A Original Gadgets Davao Direct Supplier is a **showcase and direct-inquiry web application** (not an e-commerce cart or checkout store). It lets buyers browse live on-hand gadgets, verify technical specs and bundled freebies, check installment and Cash On Delivery options, locate any of the 5 Mindanao branches for in-person testing/pickup, and jump directly to Messenger or hotline inquiry.

## Positioning

Mindanao's direct gadget supplier combining wholesale importer pricing with hands-on local verification across 5 Mindanao hubs, dedicated in-house aftersales service, included laptop essentials (bag, mouse, mousepad, Windows + Office setup), and accessible financing (COD, GGives, Skyro, cards, GCash, Maya, QR Ph).

## Operating Context

- **No cart, no checkout, no online payment processing:** Every product card and detail modal routes buyers to Messenger or direct hotline (`0953 491 6172` and branch hotlines) or an in-person branch visit.
- **5 Mindanao Branches:**
  1. Bonifacio Davao City (Main Branch & Service Center)
  2. Buhangin (Davao City North)
  3. Digos City (Davao del Sur)
  4. Panabo City (Davao del Norte)
  5. Samal Island (IGaCoS Hub)
- **Mobile-first catalog speed:** Many Mindanao shoppers browse on mobile data; catalog filtering, search, and Supabase range pagination (`12` items per page) must remain fast and responsive.

## Capabilities and Constraints

- Public users have read-only access via Supabase Row Level Security (`RLS`) to active products, categories, branches, and store settings.
- Only authenticated admin users (verified in `private.admin_users` / `admin_roles`) can create, update, toggle stock status, upload product photos, or delete records.
- Catalog supports keyword search, category filtering, brand/price/condition/payment filters, sorting, grid/list toggle, and numbered page controls backed by Supabase `.range(from, to)` queries.
- Placeholder Messenger URLs and branch phone numbers starting with `0953 491 6172` are stored in `store_settings` / `branches` so admins can update them without redeploying.

## Brand Commitments

- **Store Name:** L & A Original Gadgets — Davao Direct Supplier
- **Tagline:** "We bring your ideas to life"
- **Brand Asset:** `public/assets/L&A logo.jpg`
- **Core Trust Promises:** Authentic units, direct supplier pricing in PHP (`₱`), dedicated service center & warranty/aftersales support, bundled laptop essentials, and transparent branch testing locations.

## Evidence on Hand

- Connected Google Stitch project `L&A Website` (`projects/770809064070056258`) with desktop and mobile storefront screens and admin wireframes.
- Brand logo asset `L&A logo.jpg` (`2048×2048`) and promo reference `sample_edits.jpg` (`1924×2048`).
- *Note:* Customer review excerpts and recognition/trust milestones displayed on the storefront should be clearly labeled or backed by editable store data rather than fabricated metrics.

## Product Principles

1. **Inquiry clarity over checkout friction:** Surface price, specs, stock status, inclusions, and one-tap Messenger/hotline contact immediately.
2. **Direct Davao authenticity:** Keep branch addresses, showroom hours, warranty/aftersales info, and payment logos visible and accurate.
3. **Mobile-first speed:** Server-backed search, filtering, and `.range()` pagination keep payloads light on mobile connections.
4. **Database-enforced security:** Public read-only access and admin-only mutations are enforced in PostgreSQL RLS and Storage policies, never only in the UI.
