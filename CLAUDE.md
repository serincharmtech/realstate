# Thalo Properties (placeholder name)

Real estate website for Udayapur, Nepal. Built 2026-12-25 on the same stack as `../pahiran` and `../shikhar-gym`. README.md covers setup and deployment.

## Stack
Next.js 16 (App Router), React 19, TypeScript, Tailwind 3, Drizzle + Neon HTTP driver, zod, jose JWT (admin cookie), Cloudflare Workers via `@opennextjs/cloudflare`. Dev port **3016**. Local DB `thalo_realestate` through the container `thalo-realestate-neon-proxy` on port 4448.

## Where things live
- `src/lib/listing.ts`: allowed values, labels, price units, status flows. `src/lib/land.ts`: land units. Neither imports the database, so client components can use them.
- `src/lib/properties.ts`: public search and queries. `src/lib/settings.ts`: everything staff edit in Settings.
- Admin: `/admin` (overview, inquiries, properties, owners, settings).

## Rules to keep
- Money is in paisa in **bigint** columns (integer overflows at Rs 2.1 crore). `price` is as quoted; `price_total` is the whole price, worked out on save, and is what search filters and sorts on.
- Land is stored in square feet and shown in `land_system` units.
- Listing code is `TH-` + (1000 + id): use `codeOf` / `idFromCode`.
- Request status changes are conditional SQL updates using `INQUIRY_FLOW` / `LEAD_FLOW`. "Create draft listing" claims the owner request first, so a double tap makes one draft.
- "Papers seen" appears on the site only with a date staff entered. Never seed or default it.
- Forms use `useForm()` in `form-parts.tsx`; a plain `<form action>` would clear what the person typed after an error.
- Admin pages call `requireAdminPage()`, server actions call `requireAdmin()`.
- Survey yellow marks plot boundaries and the main action only.
- Plain `<img>` with `img()`/`imgSrcSet()`. New photo hosts go in both the CSP (`next.config.mjs`) and `isAllowedPhoto`.

## Checks
```
npx tsc --noEmit && npx eslint . && npx next build
```
