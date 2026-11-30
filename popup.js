document.addEventListener('DOMContentLoaded', async () => {
  const calculations = window.TimeWorthCalculations;
  const storage = window.TimeWorthStorage;
  const i18n = window.TimeWorthI18n;
  const theme = window.TimeWorthTheme;
  const settingsForm = document.getElementById('settings-form');
  const themeToggleButton = document.getElementById('theme-toggle');
  const currencySelector = document.getElementById('currency-selector');
  const salaryAmountInput = document.getElementById('salary-amount');
  const weeklyHoursInput = document.getElementById('weekly-hours');
  const weeklyHoursError = document.getElementById('weekly-hours-error');
  const calculatedRateSpan = document.getElementById('calculated-rate');
  const statusToast = document.getElementById('status-toast');
  const announcer = document.getElementById('form-announcer');
  const salaryTypeRadios = document.getElementsByName('salaryType');
  const t = (key, replacements) => i18n.translate(key, replacements);

  let toastTimeout = null;
  let announceTimer = null;
  let announcedField = null;
  const announced = new WeakSet();

  applyLocalization();

  weeklyHoursInput.min = calculations.WEEKLY_HOURS_MIN;
  weeklyHoursInput.max = calculations.WEEKLY_HOURS_MAX;

  // Load settings on popup open
  const items = await storage.getSettings(calculations.DEFAULT_SETTINGS);
  const hasSavedCurrency = Array.from(currencySelector.options).some(
    (option) => option.value === items.currencySymbol
  );
  currencySelector.value = hasSavedCurrency
    ? items.currencySymbol
    : calculations.DEFAULT_SETTINGS.currencySymbol;
  // Set form fields based on saved data
  salaryAmountInput.value = items.salaryAmount;
  weeklyHoursInput.value = items.weeklyHours;

  for (const radio of salaryTypeRadios) {
    if (radio.value === items.salaryType) {
      radio.checked = true;
      break;
    }
  }

  updateHourlyRatePreview();

  // Calculate and update the preview in real-time
  function updateHourlyRatePreview() {
    const salaryAmount = parseFloat(salaryAmountInput.value);
    const weeklyHours = parseFloat(weeklyHoursInput.value);
    const salaryType = getSelectedSalaryType();
    const currency = currencySelector.value;

    if (!calculations.isValidSalaryAmount(salaryAmount) || !calculations.isValidWeeklyHours(weeklyHours)) {
      calculatedRateSpan.textContent = `${currency}0.00/${t('hourlyRateSuffix')}`;
      return;
    }

    const hourlyRate = calculations.calculateHourlyRate({
      salaryAmount,
      weeklyHours,
      salaryType
    });

    calculatedRateSpan.textContent = `${currency}${hourlyRate.toFixed(2)}/${t('hourlyRateSuffix')}`;
  }

  function applyLocalization() {
    document.documentElement.lang = i18n.getLanguageCode(i18n.getBrowserLanguage());

    document.querySelectorAll('[data-i18n]').forEach((element) => {
      element.textContent = t(element.dataset.i18n);
    });

    document.querySelectorAll('[data-i18n-aria-label]').forEach((element) => {
      element.setAttribute('aria-label', t(element.dataset.i18nAriaLabel));
    });

    weeklyHoursError.textContent = t('weeklyHoursValidation', {
      min: calculations.WEEKLY_HOURS_MIN,
      max: calculations.WEEKLY_HOURS_MAX
    });
  }

  function getSelectedSalaryType() {
    for (const radio of salaryTypeRadios) {
      if (radio.checked) {
        return radio.value;
      }
    }
    return 'annual';
  }

  function linkError(input, shown) {
    const errorId = input.dataset.error;
    if (!errorId) return;
    const ids = (input.getAttribute('aria-describedby') || '')
      .split(/\s+/)
      .filter((id) => id && id !== errorId);
    if (shown) ids.push(errorId);
    if (ids.length) {
      input.setAttribute('aria-describedby', ids.join(' '));
    } else {
      input.removeAttribute('aria-describedby');
    }
  }

  function isFieldValid(input) {
    const value = parseFloat(input.value);
    if (input === salaryAmountInput) {
      const valid = calculations.isValidSalaryAmount(value);
      input.setCustomValidity(valid ? '' : t('salaryValidation'));
      return valid;
    }
    if (input === weeklyHoursInput) {
      const valid = calculations.isValidWeeklyHours(value);
      input.setCustomValidity(
        valid
          ? ''
          : t('weeklyHoursValidation', {
            min: calculations.WEEKLY_HOURS_MIN,
            max: calculations.WEEKLY_HOURS_MAX
          })
      );
      return valid;
    }
    return input.checkValidity();
  }

  function announceError(input) {
    const errorEl = document.getElementById(input.dataset.error);
    if (!errorEl) return;
    const label = input.labels?.[0] ? `${input.labels[0].textContent.trim()}: ` : '';
    clearTimeout(announceTimer);
    announcer.textContent = '';
    announcedField = input;
    announceTimer = setTimeout(() => {
      announcer.textContent = `${label}${errorEl.textContent.trim()}`;
    }, 500);
  }

  function syncFieldAria(input, { announce = false, forceShow = false } = {}) {
    const valid = isFieldValid(input);
    const invalid = forceShow ? !valid : (!valid && input.matches(':user-invalid'));

    if (invalid) {
      if (announce && !announced.has(input)) {
        announceError(input);
        announced.add(input);
      }
      input.setAttribute('aria-invalid', 'true');
      linkError(input, true);
    } else {
      input.setAttribute('aria-invalid', 'false');
      linkError(input, false);
      announced.delete(input);
      if (announcedField === input) {
        clearTimeout(announceTimer);
        announcer.textContent = '';
      }
    }

    return valid;
  }

  // Bind input and change events for real-time preview updating & accessible validation
  if (themeToggleButton && theme) {
    themeToggleButton.addEventListener('click', () => {
      theme.toggleScheme();
    });
  }

  currencySelector.addEventListener('change', updateHourlyRatePreview);

  for (const field of [salaryAmountInput, weeklyHoursInput]) {
    field.addEventListener('blur', () => {
      syncFieldAria(field, { announce: true });
    });

    field.addEventListener('input', () => {
      updateHourlyRatePreview();
      if (field.getAttribute('aria-invalid') === 'true' || field.matches(':user-invalid')) {
        syncFieldAria(field);
      }
    });
  }

  for (const radio of salaryTypeRadios) {
    radio.addEventListener('change', updateHourlyRatePreview);
  }

  // Unified form submission
  settingsForm.addEventListener('submit', async (event) => {
    event.preventDefault();

    let firstInvalid = null;
    for (const field of [salaryAmountInput, weeklyHoursInput]) {
      const valid = syncFieldAria(field, { forceShow: true });
      if (!valid && !firstInvalid) {
        firstInvalid = field;
      }
    }

    if (firstInvalid) {
      firstInvalid.focus();
      return;
    }

    const result = await storage.saveSettings({
      currencySymbol: currencySelector.value,
      salaryType: getSelectedSalaryType(),
      salaryAmount: parseFloat(salaryAmountInput.value),
      weeklyHours: parseFloat(weeklyHoursInput.value)
    });

    if (result.ok) {
      showToast(t('successToast'));
    } else {
      showToast(t('saveErrorToast'), true);
    }
  });

  function showToast(message, isError = false) {
    clearTimeout(toastTimeout);
    statusToast.classList.toggle('error', isError);
    statusToast.textContent = message;
    statusToast.classList.add('show');

    toastTimeout = setTimeout(() => {
      statusToast.classList.remove('show');
    }, 2200);
  }
});
