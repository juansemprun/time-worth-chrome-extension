(function() {
  const calculations = window.TimeWorthCalculations;
  const storage = window.TimeWorthStorage;
  const i18n = window.TimeWorthI18n;

  // Constants
  const SVG_NS = 'http://www.w3.org/2000/svg';
  const BATCH_SIZE = 20;
  const PRICE_ROOT_SELECTOR = '.a-price:not(.a-text-price), #priceblock_ourprice, #priceblock_dealprice, #priceblock_saleprice';
  const COMBINED_PRICE_SELECTOR = '.a-price:not(.a-text-price) .a-offscreen, #priceblock_ourprice, #priceblock_dealprice, #priceblock_saleprice';

  let userSettings = null;
  let hourlyWage = 0;
  let renderGeneration = 0;

  // Retrieve user settings and calculate hourly wage
  async function loadSettings() {
    userSettings = await storage.getSettings(calculations.DEFAULT_SETTINGS);
    hourlyWage = calculations.calculateHourlyRate(userSettings);
  }

  function createBadgeElement(badgeText, tooltipText) {
    const badge = document.createElement('span');
    badge.className = 'timeworth-badge';
    badge.setAttribute('title', tooltipText);

    const svg = document.createElementNS(SVG_NS, 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('aria-hidden', 'true');

    const circle = document.createElementNS(SVG_NS, 'circle');
    circle.setAttribute('cx', '12');
    circle.setAttribute('cy', '12');
    circle.setAttribute('r', '10');

    const polyline = document.createElementNS(SVG_NS, 'polyline');
    polyline.setAttribute('points', '12 6 12 12 16 14');

    svg.appendChild(circle);
    svg.appendChild(polyline);

    const textSpan = document.createElement('span');
    textSpan.className = 'hours-text';
    textSpan.textContent = badgeText;

    badge.appendChild(svg);
    badge.appendChild(textSpan);

    badge.addEventListener('click', (event) => {
      event.preventDefault();
      event.stopPropagation();
    });

    return badge;
  }

  // Inject or update the hours badge next to the price element
  function processPriceElement(element) {
    // Determine the element to insert after.
    // If it's a hidden .a-offscreen span inside a .a-price container, insert after the .a-price container itself.
    const targetToInsertAfter = element.closest('.a-price') || element;
    if (!targetToInsertAfter || !targetToInsertAfter.parentNode) return;

    const existingBadge = targetToInsertAfter.nextElementSibling;
    const rawPriceText = element.textContent.trim();
    const priceValue = calculations.parsePrice(rawPriceText);

    if (!priceValue || hourlyWage <= 0) {
      if (existingBadge && existingBadge.classList.contains('timeworth-badge')) {
        existingBadge.remove();
      }
      return;
    }

    const hoursEquivalent = priceValue / hourlyWage;
    const formattedHours = calculations.formatHours(hoursEquivalent);
    const badgeText = `(~${formattedHours} ${i18n.translate('badgeHoursAbbreviation')})`;
    const currencySymbol = userSettings.currencySymbol;
    const tooltipText = i18n.translate('badgeTooltip', {
      currency: currencySymbol,
      price: priceValue.toFixed(2),
      hourlyRate: hourlyWage.toFixed(2),
      hourUnit: i18n.translate('hourlyRateSuffix'),
      salaryType: i18n.translate(userSettings.salaryType === 'monthly' ? 'tooltipSalaryTypeMonthly' : 'tooltipSalaryTypeAnnual'),
      salaryAmount: userSettings.salaryAmount,
      weeklyHours: userSettings.weeklyHours,
      hoursUnit: i18n.translate('badgeHoursAbbreviation')
    });

    // Check if the badge already exists as the next sibling of the target
    if (existingBadge && existingBadge.classList.contains('timeworth-badge')) {
      const textSpan = existingBadge.querySelector('.hours-text');
      if (textSpan && textSpan.textContent !== badgeText) {
        textSpan.textContent = badgeText;
      }
      if (existingBadge.getAttribute('title') !== tooltipText) {
        existingBadge.setAttribute('title', tooltipText);
      }
      return;
    }

    const badge = createBadgeElement(badgeText, tooltipText);
    targetToInsertAfter.parentNode.insertBefore(badge, targetToInsertAfter.nextSibling);
  }

  function isBadgeNode(node) {
    return node.nodeType === Node.ELEMENT_NODE &&
      (node.classList.contains('timeworth-badge') || Boolean(node.closest('.timeworth-badge')));
  }

  function nodeHasPrice(node) {
    return node.nodeType === Node.ELEMENT_NODE &&
      !isBadgeNode(node) &&
      (node.matches(PRICE_ROOT_SELECTOR) || Boolean(node.querySelector(PRICE_ROOT_SELECTOR)));
  }

  function mutationAffectsPrices(mutations) {
    for (const mutation of mutations) {
      if (mutation.type === 'characterData') {
        const parentEl = mutation.target.parentElement;
        if (parentEl && !isBadgeNode(parentEl) && parentEl.closest(PRICE_ROOT_SELECTOR)) {
          return true;
        }
        continue;
      }

      if (mutation.type !== 'childList') continue;

      const changedNodes = [...mutation.addedNodes, ...mutation.removedNodes];
      if (changedNodes.length > 0 && changedNodes.every((node) => isBadgeNode(node))) {
        continue;
      }

      if (
        mutation.target.nodeType === Node.ELEMENT_NODE &&
        !isBadgeNode(mutation.target) &&
        mutation.target.closest(PRICE_ROOT_SELECTOR)
      ) {
        return true;
      }

      if (changedNodes.some((node) => nodeHasPrice(node))) {
        return true;
      }
    }

    return false;
  }

  // Run calculation over all matched price elements in non-blocking animation-frame batches
  async function runCalculation() {
    if (hourlyWage <= 0) return;

    const currentGeneration = ++renderGeneration;
    const elements = Array.from(document.querySelectorAll(COMBINED_PRICE_SELECTOR))
      .filter((element) => element.textContent.trim());

    for (let i = 0; i < elements.length; i += BATCH_SIZE) {
      if (currentGeneration !== renderGeneration) return;
      const batch = elements.slice(i, i + BATCH_SIZE);
      await new Promise((resolve) => requestAnimationFrame(() => {
        if (currentGeneration === renderGeneration) {
          batch.forEach((element) => processPriceElement(element));
        }
        resolve();
      }));
      if (typeof scheduler !== 'undefined' && typeof scheduler.yield === 'function') {
        await scheduler.yield();
      }
    }
  }

  // Initial Load and Setup
  (async () => {
    await loadSettings();
    await runCalculation();

    // Debounced observer to watch for dynamic DOM updates (SPA transitions, variations, scroll loading)
    let debounceTimeout = null;
    const observer = new MutationObserver((mutations) => {
      if (!mutationAffectsPrices(mutations)) return;
      if (debounceTimeout) clearTimeout(debounceTimeout);
      debounceTimeout = setTimeout(() => {
        runCalculation();
      }, 150);
    });

    if (document.body) {
      observer.observe(document.body, {
        childList: true,
        subtree: true,
        characterData: true
      });
    }

    // Listen for changes in chrome storage to dynamically update badges without page reload
    storage.onSettingsChanged(async () => {
      await loadSettings();
      // Remove old badges to force recalculation with new settings
      document.querySelectorAll('.timeworth-badge').forEach((b) => b.remove());
      await runCalculation();
    });
  })();
})();
