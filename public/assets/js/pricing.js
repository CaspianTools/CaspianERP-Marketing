/*
 * The live price on /pricing, and the user-count calculator.
 *
 * The price is per active user, monthly or yearly. The figures are Stripe's:
 * the admin panel's "Sync from Stripe" writes them to the platform settings,
 * and the application publishes them at
 * https://app.caspianerp.com/api/public/site — public, cached a few minutes —
 * so a price change in Stripe reaches this page without editing this site.
 *
 * An enhancement only: the page ships with "Priced per active user, monthly or
 * yearly" in place of a figure, which is what a visitor without JavaScript, or
 * with the application unreachable, reads; the calculator stays hidden. Every
 * word shown is in the page itself, so the generator translates it — this
 * script only writes numbers. "(2 months free)" is shown only when the two
 * prices really work out at that. Nothing is sent but the request itself; no
 * cookie, no identifier. The origin must match APP_ORIGIN in i18n/config.mjs
 * and be allowed by connect-src in firebase.json.
 */
(function () {
  var amount = document.querySelector('[data-live-price]');
  if (!amount || !window.fetch) return;
  var lang = document.documentElement.lang || 'en';

  function show(selector) {
    document.querySelectorAll(selector).forEach(function (n) { n.hidden = false; });
  }

  function formatter(currency, whole) {
    try {
      return new Intl.NumberFormat(lang, { style: 'currency', currency: currency, maximumFractionDigits: whole ? 0 : 2 });
    } catch (e) {
      return { format: function (n) { return n + ' ' + currency; } };
    }
  }

  function money(value, currency) {
    return formatter(currency, value % 1 === 0).format(value);
  }

  window.fetch('https://app.caspianerp.com/api/public/site', { credentials: 'omit' })
    .then(function (res) { return res.ok ? res.json() : null; })
    .then(function (config) {
      var p = config && config.pricing;
      if (!p || typeof p.perUserMonthly !== 'number' || !(p.perUserMonthly > 0) || !/^[A-Z]{3}$/.test(p.currency)) return;
      var monthly = p.perUserMonthly;
      var yearly = typeof p.perUserYearly === 'number' && p.perUserYearly > 0 ? p.perUserYearly : null;

      amount.textContent = money(monthly, p.currency);
      amount.hidden = false;
      show('[data-live-price-unit]');
      document.querySelectorAll('[data-price-fallback]').forEach(function (n) { n.hidden = true; });

      var yearlyAmount = document.querySelector('[data-live-price-yearly]');
      if (yearly && yearlyAmount) {
        yearlyAmount.textContent = money(yearly, p.currency);
        show('[data-live-yearly]');
        // Months free = what twelve months cost, less the yearly price, in months.
        var saved = (monthly * 12 - yearly) / monthly;
        if (Math.abs(saved - 2) < 1e-9) show('[data-live-saving]');
      } else {
        // No yearly figure published yet (it comes from Stripe, or the
        // admin panel's yearly field): say yearly exists rather than hide it.
        show('[data-live-yearly-fallback]');
      }

      var calc = document.querySelector('[data-seat-calc]');
      var range = document.querySelector('[data-seat-range]');
      if (!calc || !range) return;
      var count = document.querySelector('[data-seat-count]');
      var totalMonth = document.querySelector('[data-seat-total-month]');
      var totalYear = document.querySelector('[data-seat-total-year]');
      function update() {
        var users = Math.max(1, Math.round(Number(range.value) || 1));
        if (count) count.textContent = String(users);
        if (totalMonth) totalMonth.textContent = money(Math.round(monthly * users * 100) / 100, p.currency);
        if (totalYear && yearly) totalYear.textContent = money(Math.round(yearly * users * 100) / 100, p.currency);
      }
      range.addEventListener('input', update);
      update();
      calc.hidden = false;
      if (yearly) show('[data-seat-yearly]');
    })
    .catch(function () { /* the fallback wording stays */ });
})();
