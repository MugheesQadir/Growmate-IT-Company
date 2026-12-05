# How to edit the Growmate website

## The easy way: the Editor page

1. Open the website with **Live Server** in VS Code.
2. Go to **editor.html** (for example `http://127.0.0.1:5500/editor.html`).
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
| **Projects** | Editor page, or `assets/data/projects.json` |
| **Reviews** | Editor page, or `assets/data/reviews.json` |
| **EmailJS keys** (contact form) | Editor page → Settings, or `assets/data/settings.json` |
| **Colours and design** | `assets/css/style.css` (colours are at the top) |
| Text on a normal page | That page's `.html` file |

You never need to edit `assets/js/app.js` or `project.html`.

---

## Adding a new project

1. Put its screenshots in `assets/images/projects/` (`.webp`, under 200 KB, lowercase names like `my-project.webp`).
2. Editor → Projects → **Add new** → fill in the form → **Save file**.
3. Add its page to `sitemap.xml`:
   `<url><loc>https://www.growmate.co.uk/project.html?p=my-project</loc><lastmod>2027-01-01</lastmod></url>`

It appears automatically on the Home page, the Projects page (with a filter button for its type),
the matching service pages, and gets its own case study page: `project.html?p=my-project`.

---

## Important

- Always open the site with **Live Server**. If you double-click an `.html` file, the menu and footer will not load.
- If something disappears after a change, press **F12 → Console**. The red message tells you which file has a problem.
