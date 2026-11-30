# TimeWorth Publication Checklist

Use this checklist before submitting TimeWorth to the Chrome Web Store. Listing copy, permission justifications, and privacy disclosures are tracked in [`CHROMEWEBSTORE.md`](../../CHROMEWEBSTORE.md).

## Required before submission

- [x] Replace `[your contact email]` in the privacy policy.
- [ ] Host `docs/publication/privacy-policy.md` at a live public URL and review it for your jurisdiction.
- [x] Create final extension icons in the required Chrome Web Store sizes.
- [ ] Refresh `assets/screenshots/settings.png` to match the updated popup UI (USD/EUR/CAD, inline validation, light/dark theme).
- [ ] Confirm `CHROMEWEBSTORE.md` short description, detailed description, category, and privacy wording.
- [x] Confirm there are no third-party font/resource requests in the extension build.
- [ ] Complete the Chrome Web Store privacy declarations accurately.
- [ ] Run `node --test tests/*.test.js` and the manual QA checklist below.
- [ ] Run `./package-extension.sh` to generate a clean ZIP for upload.

## Clean ZIP contents checklist

Include only files needed by the extension at runtime (handled automatically by `package-extension.sh`):

- [x] `manifest.json`
- [x] `popup.html`
- [x] `popup.css`
- [x] `popup-theme.js`
- [x] `popup.js`
- [x] `content.js`
- [x] `content.css`
- [x] `timeworth-calculations.js`
- [x] `timeworth-storage.js`
- [x] `timeworth-i18n.js`
- [x] `_locales/en/messages.json` and `_locales/es/messages.json`
- [x] `assets/icons/icon-16.png`, `icon-32.png`, `icon-48.png`, `icon-128.png`

Do not include development-only or publication-only files in the upload ZIP:

- [x] Exclude `docs/` and `CHROMEWEBSTORE.md`
- [x] Exclude `assets/screenshots/` from the extension ZIP; upload screenshots separately in the Chrome Web Store dashboard.
- [x] Exclude `tests/`
- [x] Exclude `README.md`, `.agents/`, `skills-lock.json`, and `package-extension.sh`
- [x] Exclude `.git/` and Git metadata
- [x] Exclude local notes, screenshot drafts, and unused assets

## Manual QA checklist

### Popup settings

- [ ] Open the extension popup successfully.
- [ ] Confirm the popup displays in English when the browser language is English.
- [ ] Confirm the popup displays in Spanish when the browser language is Spanish.
- [ ] Change currency and confirm the hourly-rate preview updates.
- [ ] Enter annual salary, salary amount, and weekly hours, then save.
- [ ] Enter monthly salary, salary amount, and weekly hours, then save.
- [ ] Confirm validation prevents invalid salary amounts.
- [ ] Confirm validation prevents weekly hours outside the allowed range.

### Amazon badge behavior

- [ ] Open a supported Amazon domain from `manifest.json`.
- [ ] Confirm a TimeWorth badge appears near supported product prices.
- [ ] Confirm the badge shows an estimated working-time value.
- [ ] Confirm the badge tooltip reflects the saved settings.
- [ ] Change settings in the popup and confirm badges update without a full extension reinstall.
- [ ] Check at least one Amazon domain that uses comma decimal formatting, if available.

### Storage and privacy expectations

- [ ] Confirm settings persist after closing and reopening the popup.
- [ ] Confirm settings are stored through Chrome extension storage.
- [ ] Confirm the extension requests only the `storage` permission plus the Amazon host matches declared in `manifest.json`.
- [ ] Confirm no analytics, tracking, or external network requests are expected from TimeWorth.
- [ ] Confirm the popup does not request Google Fonts or other third-party resources in the final packaged build.
- [ ] Confirm no backend, API key, or external service configuration is required.

## Developer dashboard fields

- [ ] Extension name: `TimeWorth`
- [ ] Short description: copy from `CHROMEWEBSTORE.md`.
- [ ] Detailed description: paste the detailed description from `CHROMEWEBSTORE.md`.
- [ ] Category: `Productivity`
- [ ] Privacy policy URL: publish the privacy policy and paste the final URL.
- [ ] Privacy declarations: declare only the data and permissions the extension actually uses.

## Final review

- [ ] Store copy matches the current extension behavior.
- [ ] Privacy policy matches the current extension behavior.
- [ ] Screenshots show the current UI.
- [ ] ZIP contains no source-control, planning, or documentation artifacts.
- [ ] Uploaded build installs and runs from the Chrome Web Store developer dashboard test flow.
