# Closeloop website

A static website published with GitHub Pages: https://closeloop.eu

| Folder | Contents |
|---|---|
| `site/` | The website. Everything here is public. |
| `apps-script/` | Saves contact form enquiries to a private Google Sheet |
| `tests/` | Checks run before every publish |
| `.github/workflows/` | Publishes the site when `main` changes |

## Turn on publishing (once)

In the repository: **Settings > Pages > Build and deployment > Source > GitHub Actions**.
After that, every push to `main` runs the tests and publishes `site/`.

## Use closeloop.eu (once)

1. In the repository, open **Settings > Pages**, enter `closeloop.eu` under
   **Custom domain** and save. Do this before changing DNS.
2. In GoDaddy, open the DNS settings for `closeloop.eu`. Remove the existing
   `A` record for `@` (usually "Parked") and any existing `www` record, then add:

   | Type | Name | Value |
   |---|---|---|
   | A | `@` | `185.199.108.153` |
   | A | `@` | `185.199.109.153` |
   | A | `@` | `185.199.110.153` |
   | A | `@` | `185.199.111.153` |
   | CNAME | `www` | `amarpai.github.io` |

   Leave the `NS` and `SOA` records alone, and any `MX` or `TXT` records for email.
3. When GitHub's DNS check passes, tick **Enforce HTTPS**.
4. Run the publishing workflow once more (**Actions > Test and publish website >
   Run workflow**) so the 404 page uses the new address.

## Logo

| File | Use |
|---|---|
| `site/logo.svg` | Full logo on dark backgrounds |
| `site/logo-on-light.svg` | Full logo on light backgrounds |
| `site/logo-mark.svg` | Symbol only, on dark backgrounds |
| `site/favicon.svg` | Browser tab icon |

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
- [ ] Trademark check for the name "Closeloop"
- [ ] Bracketed items in `site/privacy.html` and `site/legal.html`
- [ ] Legal review of both pages
