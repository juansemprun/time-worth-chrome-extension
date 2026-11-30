(function(global) {
  const DEFAULT_SETTINGS = Object.freeze({
    currencySymbol: '$',
    salaryType: 'annual',
    salaryAmount: 50000,
    weeklyHours: 40
  });

  const WEEKLY_HOURS_MIN = 1;
  const WEEKLY_HOURS_MAX = 168;
  const WEEKS_PER_YEAR = 52;
  const WEEKS_PER_MONTH = WEEKS_PER_YEAR / 12;

  function resolveSingleSeparator(cleaned, separator) {
    const parts = cleaned.split(separator);
    if (parts.length === 2) {
      const [before, after] = parts;
      if (after.length === 3 && before !== '0' && before.length <= 3) {
        return before + after;
      }
      return `${before}.${after}`;
    }

    if (parts.slice(1).every((part) => part.length === 3)) {
      return parts.join('');
    }
    return `${parts.slice(0, -1).join('')}.${parts[parts.length - 1]}`;
  }

  function parsePrice(priceText) {
    if (typeof priceText === 'number') {
      return Number.isFinite(priceText) && priceText > 0 ? priceText : null;
    }
    if (typeof priceText !== 'string') return null;

    const firstSegment = priceText.split(/(?<=\d)\s*(?:[-–—]|\bto\b)\s*/i)[0];
    if (/^\D*-\s*\d/.test(firstSegment)) return null;

    const tokenMatch = firstSegment.match(/\d[\d., \u00A0\u202F]*\d|\d/);
    if (!tokenMatch) return null;

    let cleaned = tokenMatch[0].replace(/[ \u00A0\u202F]/g, '');
    const lastPeriodIdx = cleaned.lastIndexOf('.');
    const lastCommaIdx = cleaned.lastIndexOf(',');

    if (lastPeriodIdx !== -1 && lastCommaIdx !== -1) {
      const decSep = lastPeriodIdx > lastCommaIdx ? '.' : ',';
      const thouSep = decSep === '.' ? ',' : '.';
      const parts = cleaned.split(thouSep).join('').split(decSep);
      cleaned = parts.length > 2
        ? `${parts.slice(0, -1).join('')}.${parts[parts.length - 1]}`
        : parts.join('.');
    } else if (lastPeriodIdx !== -1) {
      cleaned = resolveSingleSeparator(cleaned, '.');
    } else if (lastCommaIdx !== -1) {
      cleaned = resolveSingleSeparator(cleaned, ',');
    }

    const value = Number(cleaned);
    return Number.isFinite(value) && value > 0 ? value : null;
  }

  function formatHours(hours) {
    if (!Number.isFinite(hours) || hours < 0) {
      return '0.00';
    }
    return hours < 0.1 ? hours.toFixed(2) : hours.toFixed(1);
  }

  function isValidSalaryAmount(value) {
    const salaryAmount = Number(value);
    return Number.isFinite(salaryAmount) && salaryAmount > 0;
  }

  function isValidWeeklyHours(value) {
    const weeklyHours = Number(value);
    return Number.isFinite(weeklyHours) && weeklyHours >= WEEKLY_HOURS_MIN && weeklyHours <= WEEKLY_HOURS_MAX;
  }

  function calculateHourlyRate(settings) {
    const normalizedSettings = Object.assign({}, DEFAULT_SETTINGS, settings);

    if (!isValidSalaryAmount(normalizedSettings.salaryAmount) || !isValidWeeklyHours(normalizedSettings.weeklyHours)) {
      return 0;
    }

    const salaryAmount = Number(normalizedSettings.salaryAmount);
    const weeklyHours = Number(normalizedSettings.weeklyHours);
    const weeksInPeriod = normalizedSettings.salaryType === 'monthly'
      ? WEEKS_PER_MONTH
      : WEEKS_PER_YEAR;

    return salaryAmount / (weeklyHours * weeksInPeriod);
  }

  const api = Object.freeze({
    DEFAULT_SETTINGS,
    WEEKLY_HOURS_MIN,
    WEEKLY_HOURS_MAX,
    WEEKS_PER_YEAR,
    WEEKS_PER_MONTH,
    calculateHourlyRate,
    isValidSalaryAmount,
    isValidWeeklyHours,
    parsePrice,
    formatHours
  });

  global.TimeWorthCalculations = api;

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }
})(typeof globalThis !== 'undefined' ? globalThis : window);
