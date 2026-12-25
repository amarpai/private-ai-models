# Private AI Models website

A static website published with GitHub Pages: https://amarpai.github.io/private-ai-models/

| Folder | Contents |
|---|---|
| `site/` | The website. Everything here is public. |
| `apps-script/` | Saves contact form enquiries to a private Google Sheet |
| `tests/` | Checks run before every publish |
| `.github/workflows/` | Publishes the site when `main` changes |

## Turn on publishing (once)

In the repository: **Settings > Pages > Build and deployment > Source > GitHub Actions**.
After that, every push to `main` runs the tests and publishes `site/`.

## Connect the contact form (once)

GitHub Pages can't run server code or write files, so enquiries go to a Google
Sheet, which you can download as an Excel file.

1. Create a Google Sheet. Keep it private.
2. Open **Extensions > Apps Script**, replace the code with
   `apps-script/Code.gs`, and save.
3. Select **Deploy > New deployment > Web app**. Set **Execute as** to **Me** and
   **Who has access** to **Anyone**, then deploy and approve access. This lets
   visitors send enquiries; it does not let them read the sheet.
4. Copy the web app address ending in `/exec` into `formEndpoint` in
   `site/js/config.js`, then push.
5. Send a test enquiry from the live site and check that it appears.

To get the Excel file: **File > Download > Microsoft Excel (.xlsx)**.

If you change `Code.gs` later, use **Deploy > Manage deployments > Edit > New
version**, which keeps the same address.

## Run locally

```bash
python3 -m http.server 8080 --directory site
```

```bash
node --test tests/site.test.mjs
```

## Still to complete

- [ ] `formEndpoint` and `contactEmail` in `site/js/config.js`
- [ ] Final company name ("Private AI Models" is a working name)
- [ ] Bracketed items in `site/privacy.html` and `site/legal.html`
- [ ] Legal review of both pages
