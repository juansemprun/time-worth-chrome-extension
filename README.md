# TimeWorth

TimeWorth is a Chrome extension that helps you see Amazon prices in a more personal way: your working time.

Instead of thinking only in money, TimeWorth converts product prices into estimated work hours based on your salary, currency, and weekly schedule.

[**Install TimeWorth from the Chrome Web Store**](https://chromewebstore.google.com/detail/timeworth/mndeeakefonackgcopkbgeelgohjdclp)

![TimeWorth hero screenshot](assets/screenshots/hero.png)

## Why TimeWorth?

Online shopping makes prices easy to compare, but it does not always make cost easy to feel. TimeWorth adds a small working-hours badge near Amazon prices so you can quickly understand what a purchase represents in your own time.

## Features

- Convert Amazon prices into estimated working hours.
- Configure salary period, salary amount, currency (`USD`, `EUR`, `CAD`), and weekly work hours.
- See lightweight badges next to supported Amazon product prices.
- Automatically updates badges when settings change.
- Supports English and Spanish based on browser language.
- Supports light and dark themes automatically with a manual toggle in the popup.
- Stores settings with Chrome sync.
- No account, backend, analytics, or tracking.

## Screenshots

### See prices in working hours

![TimeWorth badge screenshot](assets/screenshots/badge.png)

### Configure your time value

![TimeWorth settings screenshot](assets/screenshots/settings.png)

## How it works

1. Open the TimeWorth popup.
2. Choose your currency.
3. Enter your salary type, salary amount, and weekly work hours.
4. Browse supported Amazon sites.
5. TimeWorth displays an estimated work-hours badge next to product prices.

## Privacy

TimeWorth stores only the settings needed for its calculations:

- currency symbol
- salary type
- salary amount
- weekly work hours

Those settings are stored with `chrome.storage.sync`. TimeWorth does not send your settings, Amazon prices, or browsing activity to an external server.

See the full policy in [`docs/publication/privacy-policy.md`](docs/publication/privacy-policy.md).

## Supported sites

TimeWorth supports USD (`$`), EUR (`€`), and CAD (`CA$`) across the Amazon storefronts declared in [`manifest.json`](manifest.json):

- `amazon.com` (US)
- `amazon.ca` (Canada)
- `amazon.es` (Spain)
- `amazon.de` (Germany)
- `amazon.fr` (France)
- `amazon.it` (Italy)
- `amazon.nl` (Netherlands)
- `amazon.be` (Belgium)

## Local installation

To try the extension locally:

1. Clone this repository.
2. Open Chrome and go to `chrome://extensions`.
3. Enable **Developer mode**.
4. Click **Load unpacked**.
5. Select the project folder.

## Development & testing

Run the zero-dependency unit and wiring test suite with Node.js (v18+):

```bash
node --test tests/*.test.js
```

Build a clean Chrome Web Store upload package (`timeworth-v<version>.zip`) using only runtime files:

```bash
./package-extension.sh
```

## Publication status

TimeWorth is published on the [Chrome Web Store](https://chromewebstore.google.com/detail/timeworth/mndeeakefonackgcopkbgeelgohjdclp). Release metadata (`v1.1.0`), permission justifications, and privacy disclosures live in [`CHROMEWEBSTORE.md`](CHROMEWEBSTORE.md) and [`docs/publication`](docs/publication).
