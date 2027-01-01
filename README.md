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
| `site/icon.svg`, `favicon.ico`, `apple-touch-icon.png` | Browser tab and phone home screen icons. Rename `icon.svg` when the design changes, because browsers cache tab icons for a long time |

## Mascot

Ring is drawn by `site/js/mascot.js` into every `<span class="mascot" data-pose="...">`.
Poses: `hello`, `puzzled`, `train`, `search`, `key`, `mail`, `sleep` and `cheer`
(shown after an enquiry is saved). The home page uses `hello` and `mail`.

## Connect the contact form (once)

GitHub Pages can't run server code or write files, so enquiries go to a Google
Sheet, which you can download as an Excel file. Cloudflare Turnstile checks that
the sender is human. The form stays off until steps 1 to 3 are done.

1. **Cloudflare:** in the dashboard open **Turnstile > Add widget**. Add the
   hostname `closeloop.eu` and choose **Managed**. You get two keys:
   - the **site key** is public and goes in step 3
   - the **secret key** is private and goes only in step 2, never in this repository
2. **Google:** open your sheet, then **Extensions > Apps Script**.
   - Replace the code with `apps-script/Code.gs` and save.
   - In **Project Settings > Script Properties**, add `TURNSTILE_SECRET` with the
     secret key as its value.
   - Select **Deploy > New deployment > Web app**. Set **Execute as** to **Me** and
     **Who has access** to **Anyone**, then deploy and approve access. Visitors can
     send enquiries but can't read the sheet.
3. **Website:** in `site/js/config.js`, set `formEndpoint` to the web app address
   ending in `/exec` and `turnstileSiteKey` to the site key, then push.
4. Send a test enquiry from the live site and check that it appears in the sheet.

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

- [ ] `formEndpoint`, `turnstileSiteKey` and `contactEmail` in `site/js/config.js`
- [ ] Trademark check for the name "Closeloop"
- [ ] Bracketed items in `site/privacy.html` and `site/legal.html`
- [ ] Legal review of both pages
