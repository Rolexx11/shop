# Shop Collection

Free, deploy-ready clothing store starter with:

- Homepage, category pages, search, filters, product cards, cart, checkout, account, order history, and admin panel.
- Local demo database using `localStorage`, so it works immediately without Firebase.
- Firebase-ready docs and security rules for the next phase.
- No paid services and no required npm packages for this first version.

## Run locally

From this folder:

```powershell
node tools/dev-server.mjs
```

Then open:

```text
http://localhost:4173
```

## Demo admin

```text
Email: admin@shopcollection.local
Password: admin12345
```

## Change the WhatsApp number

Edit `src/js/config.js`:

```js
whatsappNumber: "918709901431"
```

Use country code plus number, digits only. Example: `919876543210`.

## Add a new section or subsection as developer

Edit `src/js/data/categories.js` and add a new object:

```js
{
  id: "sportswear",
  name: "Sportswear",
  summary: "Training fits and everyday activewear.",
  accent: "#008c7a",
  subcategories: [
    { id: "track-pants", name: "Track Pants" },
    { id: "performance-tees", name: "Performance Tees" }
  ]
}
```

You can also add sections from the Admin panel without editing files. Admin changes are stored in local browser data for now.

## Deploy free on Vercel

1. Push this folder to GitHub.
2. Import the repo on [Vercel](https://vercel.com/new).
3. Set **Root Directory** to `shop-collection` if the repo root is the parent folder.
4. Vercel will run `npm run build` and publish the `dist` folder.
5. Add a custom domain later only if you want one.

Local production preview:

```powershell
npm run build
node tools/dev-server.mjs
```

Then open `http://localhost:4173` (the dev server serves from the project root; Vercel serves from `dist`).

## Firebase later

See `docs/firebase-setup.md`. The current app intentionally runs without Firebase so you can review and edit the store first.
