# How to edit the Growmate website

## The easy way: the Editor page

1. Open the website with **Live Server** in VS Code.
2. Go to **editor.html** (for example `http://127.0.0.1:5500/editor.html`; use your own Live Server port).
3. Choose a tab: **Projects**, **Reviews** or **Settings**.
4. Click an item to change it, or press **Add new**.
5. Press **Save file** and save it into the `assets/data` folder (replace the old file).
6. Refresh the website. Then push to GitHub:

```
git add .
git commit -m "Say what you changed"
git push
```

The editor page is hidden from Google and is not linked anywhere on the site.

---

## Where everything lives

| I want to change… | File |
|---|---|
| The **menu** (top of every page) | `partials/header.html` |
| The **footer** (bottom of every page) | `partials/footer.html` |
| **Projects** and their screenshots | Editor page, or `assets/data/projects.json` |
| **Reviews** | Editor page, or `assets/data/reviews.json` |
| **EmailJS keys** (contact form) | Editor page → Settings, or `assets/data/settings.json` |
| **Colours and design** | `assets/css/style.css` (colours are at the top) |
| Text on a normal page | That page's `.html` file |
| Browser tab icon, phone icon, share picture | `favicon.ico` and `assets/images/brand/` |

You never need to edit `assets/js/app.js` or `project.html`.

---

## Adding a new project

1. Put its screenshots in `assets/images/projects/`
   (`.webp`, 1920 x 1200 for computer screenshots, 1080 x 2400 for phone screenshots,
   lowercase names like `my-project-home.webp`).
2. Editor → Projects → **Add new** → fill in the form → **Save file**.
   - **Main screenshot**: the home page on a computer.
   - **Phone screenshots**: one per line. The first one is shown in front of the main screenshot.
   - **More screenshots**: one per line, like `assets/images/projects/my-project-cart.webp | Basket`.
     They make the gallery on the case study page. Small previews appear under the box.
   - **Featured**: tick it to show the project big on the Home page.
3. Add its page to `sitemap.xml`:
   `<url><loc>https://www.growmate.co.uk/project?p=my-project</loc><lastmod>2027-01-01</lastmod></url>`

It appears automatically on the Home page, the Projects page (with a filter button for its type),
the matching service pages, and gets its own case study page: `project.html?p=my-project`.

---

## Contact form

- Until you add your EmailJS keys (Editor → Settings), the form still works:
  it opens the visitor's email app with their message ready to send to you.
- After you add the keys, messages arrive straight in your inbox and the visitor gets your auto-reply.

---

## When you have your domain

1. In VS Code press **Ctrl + Shift + H** (Replace in files).
2. Replace `www.growmate.co.uk` with your real domain (only if it is different), in all files.
3. In every page, find the line that starts with `<!-- When you have a domain, add:` and
   turn it into a real tag, for example:
   `<link rel="canonical" href="https://www.yourdomain.co.uk/about">`
4. Replace `content="assets/images/brand/og-image.jpg"` with
   `content="https://www.yourdomain.co.uk/assets/images/brand/og-image.jpg"`
   (WhatsApp, Facebook and LinkedIn need the full address to show the share picture).

---

## Important

- Always open the site with **Live Server**. If you double-click an `.html` file, the menu and footer will not load.
- If something disappears after a change, press **F12 → Console**. The red message tells you which file has a problem.
