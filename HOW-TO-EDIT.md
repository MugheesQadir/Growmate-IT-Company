# How to edit the Growmate website

Most changes need **one file only**. Find what you want to change below.

| I want to… | Open this file |
|---|---|
| Add, change or remove a **project** | `assets/js/data/projects.js` |
| Add a **client review** | `assets/js/data/reviews.js` |
| Change **EmailJS keys** (contact form) | `assets/js/main.js` (top of the file) |
| Change **colours or design** | `assets/css/style.css` (colours are at the top, section 1) |
| Change text on a normal page | That page's `.html` file |

You never need to edit `assets/js/site-content.js` or `project.html`.

---

## Add a new project (5 steps)

1. Put the screenshots in `assets/images/projects/`
   - Use `.webp`, under 200 KB, lowercase names with hyphens: `my-project.webp`
2. Open `assets/js/data/projects.js`
3. Scroll to the bottom and copy the **PROJECT TEMPLATE**
4. Paste it where it says `Add the next project here`, and fill it in
5. Add one line to `sitemap.xml`:
   `<url><loc>https://www.growmate.co.uk/project.html?p=my-project</loc><lastmod>2027-01-01</lastmod></url>`

The project now appears on the Home page, the Projects page, the right service pages,
and gets its own case study page: `project.html?p=my-project`

**Project settings you will use most**

| Setting | What it does |
|---|---|
| `id` | The short name in the link. Lowercase, no spaces: `'nexura'` |
| `featured: true` | Shows the project big on the Home page. Only one project should be `true` |
| `status` | `'live'` or `'in-progress'` (shows an "In Progress" badge) |
| `liveUrl` | The live website. Shows "View Live" buttons. Leave `''` to hide them |
| `categories` | Filter buttons: `website`, `ecommerce`, `system`, `app`, `booking`, `ads` |
| `highlights` | Big numbers on the case study. **Only real numbers** |

**To remove a project:** delete its whole `{ ... }` block (and the comma before it), then remove its line from `sitemap.xml`.

**To change the order:** move the blocks. The first project shows first.

---

## Add a client review

1. Get the client's permission to show their name and words.
2. Open `assets/js/data/reviews.js`
3. Copy the **REVIEW TEMPLATE**, paste it inside the list, fill it in.

The review appears on the Reviews page, the Home page and that project's case study.
The star average is worked out for you.

**Only real reviews.** Fake reviews are illegal in the UK (DMCC Act 2024).
While the list is empty, your own computer shows 3 grey **SAMPLE** reviews so you can test the design.
They never appear on the live website.

---

## After every change

1. Save (Ctrl + S)
2. Check it with Live Server
3. Upload:

```
git add .
git commit -m "Say what you changed"
git push
```

Cloudflare puts it live in 1–2 minutes.

---

## Something broke?

If projects or reviews disappear after an edit, you probably missed a comma or a quote.

1. Open the page in the browser and press **F12** → **Console**
2. The red message says which file and line has the problem
3. Most common mistakes:
   - Missing comma `,` between two projects or two reviews
   - An apostrophe inside text: write `'customer\'s order'`, not `'customer's order'`
   - A missing closing quote `'`
