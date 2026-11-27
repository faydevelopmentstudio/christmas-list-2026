# My 2026 Christmas List

A Christmas gift catalog with eight active Amazon gifts, a local shopping checklist, and a burrito request. The site runs entirely in the browser on GitHub Pages.

After deployment, the project will be available at `https://rfaymsasd-droid.github.io/christmas-list-2026/`.

## Local development

Use Node.js 22.12 or later. The GitHub Pages workflow builds with Node.js 24.

```sh
npm ci
npm run dev
```

Open the address Vite prints, including the `/christmas-list-2026/` path. Run `npm run build` for the TypeScript check and production build, then `npm run preview` to serve that build locally.

## Update the gifts

The catalog lives in [`src/products.json`](src/products.json). Each entry uses the Amazon product ID as its stable `id` and keeps the original short link in `amazonUrl`. Update the name, brand, category, configuration, description, and `specs` for the linked variant.

Products assigned to the Bin in `src/catalog.ts` stay in the source data for possible restoration but are excluded from active gift counts, estimates, filters, search, and shopping progress.

- For a verified US Amazon price, enter a numeric `priceUsd`, the observation date in `priceVerifiedOn` (YYYY-MM-DD), and a `priceSource` with a label and link. Leave these fields `null` when manual verification is needed.
- Add `detailsSource` for product specifications. For an image available to embed, enter an HTTPS `src`, a descriptive `alt`, and a source link. Entries with a missing image link to their Amazon listing through the purchase button.
- Verified prices sort numerically by default. The catalog puts prices below $25 in Stocking Stuffers, $25 to under $75 in Affordable Gifts, $75 to under $150 in Mid-Range Gifts, and $150 or more in Premium Gifts.
- Price data is a snapshot. Amazon prices can change and the list excludes taxes and shipping. The site excludes gifts without a verified price from its estimates.

The initial catalog resolves all eight supplied links to US Amazon product IDs. Displayed prices have dated source links in the gift specifications. When the current price could not be confirmed, the gift appears under **Prices to confirm**. Use the original Amazon link to confirm the price, availability, and selected variant before buying.

## Browser behavior

The countdown uses midnight on December 25, 2026, in the visitor’s local time zone. Selections, purchased checkmarks, appearance, and snowfall preferences are stored in that browser. The print layout includes every gift and the local checklist state. The burrito button plays a local celebration. Reduced-motion preferences pause decorative animations and disable snowfall and moving confetti.

## Deployment

In GitHub, open **Settings → Pages** and select **GitHub Actions** as the build source. The [Pages workflow](.github/workflows/pages.yml) builds on pushes to `main` and also supports manual runs. Vite uses the `/christmas-list-2026/` base path for the project site.

The project uses React, TypeScript, Vite, Tailwind CSS, Motion, Lucide, and self-hosted DM Sans and Cormorant Garamond fonts. The festive artwork is stored in `public/art/`. Product previews link to their image sources.
