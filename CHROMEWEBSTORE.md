# Chrome Web Store Listing — TimeWorth

> Last Updated: 2026-11-30

## Store Listing

**Extension Name** [REQUIRED]
TimeWorth: Price in Work Hours

**Short Description** [REQUIRED]
See Amazon prices as equivalent working hours based on your salary.

**Detailed Description** [REQUIRED]
TimeWorth helps you see Amazon product prices in terms of your own working time.

Key features:
Convert product prices into estimated working hours right next to the price on Amazon.
Support for USD ($), EUR (€), and CAD (CA$) across supported Amazon stores (United States, Canada, Spain, Germany, France, Italy, Netherlands, and Belgium).
Choose between an annual or monthly salary, set your weekly work hours, and preview your estimated hourly rate live.
Badges update automatically whenever you change your settings or switch product options on a page.
Automatic English and Spanish interface matching your browser language, with light and dark theme support.

How to use it:
1. Open the TimeWorth popup from your browser toolbar.
2. Select your salary period (Annual or Monthly) and currency (USD, EUR, or CAD).
3. Enter your net salary and weekly work hours, then click Save settings.
4. Browse any supported Amazon store to see working-hour badges beside product prices, and hover over a badge for a full breakdown.

Privacy and settings:
Your settings sync across your Chrome devices when Chrome sync is enabled, and all price calculations happen locally in your browser. TimeWorth has no external servers, no accounts, and no analytics or tracking.

Support and feedback:
If you have questions or suggestions, contact juansemprun.dev@gmail.com.

**Category** [REQUIRED]
Productivity

**Single Purpose** [REQUIRED]
Displays estimated working-time equivalents next to product prices on supported Amazon stores based on the user's configured salary and work hours.

**Primary Language** [REQUIRED]
English (with Spanish localization included)

## Graphics & Assets

| Asset | Dimensions | Status | Filename |
|-------|-----------|--------|----------|
| Store Icon [REQUIRED] | 128×128 PNG | ✅ Ready | `assets/icons/icon-128.png` |
| Screenshot 1 [REQUIRED] | 1280×800 or 640×400 | ✅ Ready | `assets/screenshots/hero.png` |
| Screenshot 2 [RECOMMENDED] | 1280×800 or 640×400 | ✅ Ready | `assets/screenshots/badge.png` |
| Screenshot 3 [RECOMMENDED] | 1280×800 or 640×400 | 🟡 Needs update | `assets/screenshots/settings.png` |
| Small Promo Tile [RECOMMENDED] | 440×280 | ⬜ Not created | |
| Marquee Promo Tile | 1400×560 | ⬜ Not created | |

### Screenshot Notes
- `hero.png` and `badge.png` show the Amazon badge in action.
- `settings.png` should be refreshed before upload so it reflects the simplified USD/EUR/CAD selector, inline validation, and light/dark popup UI.

## Permissions Justification

| Permission | Type | Justification |
|------------|------|---------------|
| `storage` | permissions | Saves the user's currency, salary period, salary amount, and weekly work hours so working-time badges persist across sessions and sync across the user's Chrome devices. |
| `https://www.amazon.com/*`, `https://www.amazon.ca/*`, `https://www.amazon.es/*`, `https://www.amazon.de/*`, `https://www.amazon.fr/*`, `https://www.amazon.it/*`, `https://www.amazon.nl/*`, `https://www.amazon.be/*` | content_scripts matches | Reads visible product price text locally in the browser on supported USD, CAD, and EUR Amazon storefronts so TimeWorth can display working-hour badges next to each price. |

## Privacy & Data Use

### Data Collection

**Does the extension collect user data?** No (preferences are stored locally / via Chrome's built-in sync only; no personal, browsing, or website data is collected or transmitted to developer or third-party servers).

| Data Type | Collected? | Transmitted Off-Device? | Purpose | Shared with Third Parties? |
|-----------|-----------|------------------------|---------|---------------------------|
| Personally identifiable info | No | No | — | No |
| Health info | No | No | — | No |
| Financial info | No (user preferences stored only in Chrome sync) | Only via Google's Chrome Sync if user enables it | Calculate hourly rate locally in browser | No |
| Authentication info | No | No | — | No |
| Personal communications | No | No | — | No |
| Location | No | No | — | No |
| Web history | No | No | — | No |
| User activity | No | No | — | No |
| Website content | No (read transiently in-memory on page) | No | Display working-hour badges locally | No |

### Data Use Certification
- [x] Data is NOT sold to third parties
- [x] Data is NOT used for purposes unrelated to the extension's core functionality
- [x] Data is NOT used for creditworthiness or lending purposes

## Privacy Policy

**Privacy Policy URL** [REQUIRED]
Host `docs/publication/privacy-policy.md` at a live public URL (for example via GitHub Pages or a public repository URL) before Chrome Web Store submission.

## Distribution

**Store URL**: https://chromewebstore.google.com/detail/timeworth/mndeeakefonackgcopkbgeelgohjdclp
**Visibility**: Public
**Regions**: All regions

## Developer Info

**Publisher Name** [REQUIRED]
[Your Publisher Name]

**Contact Email** [REQUIRED]
juansemprun.dev@gmail.com

**Support URL / Email** [RECOMMENDED]
juansemprun.dev@gmail.com

**Homepage URL** [RECOMMENDED]
[Your Repository or Homepage URL]

## Version History

| Version | Date | Changes | Status |
|---------|------|---------|--------|
| 1.1.0 | 2026-11-30 | Refactored MV3 storage with async/await, narrowed to USD/EUR/CAD Amazon stores, added non-blocking DOM batching and filtered MutationObserver, accessible inline form validation, light/dark mode toggle, and native Chrome _locales i18n | Draft |
| 1.0.0 | Previous | Initial Chrome Web Store release | Published |

## Review Notes

### Known Issues / Limitations
- Only USD, EUR, and CAD Amazon storefronts (`com`, `ca`, `es`, `de`, `fr`, `it`, `nl`, `be`) are enabled in `manifest.json`.
- Prices displayed in a currency different from the user's configured currency are still divided by the numeric hourly rate without FX conversion.
