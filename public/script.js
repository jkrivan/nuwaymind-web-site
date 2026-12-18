const header = document.querySelector('[data-header]');
const navToggle = document.querySelector('[data-nav-toggle]');
const navLinks = document.querySelector('[data-nav-links]');
const navItems = Array.from(document.querySelectorAll('.nav-links a'));
const filterButtons = document.querySelectorAll('[data-filter]');
const capabilityCards = document.querySelectorAll('[data-tags]');
const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;


!function(key) {
    if (window.reb2b) return;
    window.reb2b = {loaded: true};
    var s = document.createElement("script");
    s.async = true;
    s.src = "https://b2bjsstore.s3.us-west-2.amazonaws.com/b/" + key + "/" + key + ".js.gz";
    document.getElementsByTagName("script")[0].parentNode.insertBefore(s, document.getElementsByTagName("script")[0]);
}("QO92DHLZLEN7");


//ahrefs.com---------------------------------------------------------------------------------
  var ahrefs_analytics_script = document.createElement('script');
  ahrefs_analytics_script.async = true;
  ahrefs_analytics_script.src = 'https://analytics.ahrefs.com/analytics.js';
  ahrefs_analytics_script.setAttribute('data-key', 'nZ3+l8tmRsBXZ24SDEaBxg');
  document.getElementsByTagName('head')[0].appendChild(ahrefs_analytics_script);
//ahrefs.com---------------------------------------------------------------------------------


/* ------------------------------------------------------------------------
   Header, menu and the section bar on detail pages.
   ------------------------------------------------------------------------ */
const MENU_BREAKPOINT = 1040;

function updateHeader() {
  if (header) header.classList.toggle('scrolled', window.scrollY > 16);
}

function closeMenu() {
  if (!navToggle || !navLinks) return;
  document.body.classList.remove('nav-open');
  navToggle.setAttribute('aria-expanded', 'false');
  navToggle.setAttribute('aria-label', 'Open menu');
  navLinks.classList.remove('open');
}

if (navToggle && navLinks) {
  navToggle.addEventListener('click', () => {
    const isOpen = navToggle.getAttribute('aria-expanded') === 'true';
    navToggle.setAttribute('aria-expanded', String(!isOpen));
    navToggle.setAttribute('aria-label', isOpen ? 'Open menu' : 'Close menu');
    navLinks.classList.toggle('open', !isOpen);
    document.body.classList.toggle('nav-open', !isOpen);
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && navToggle.getAttribute('aria-expanded') === 'true') {
      closeMenu();
      navToggle.focus();
    }
  });
}

navItems.forEach((item) => item.addEventListener('click', closeMenu));

window.addEventListener('scroll', updateHeader, { passive: true });
window.addEventListener('resize', () => {
  if (window.innerWidth > MENU_BREAKPOINT) closeMenu();
});

updateHeader();

/* The section bar marks the section being read and keeps its link in view. */
(function () {
  const subnav = document.querySelector('[data-subnav]');
  if (!subnav || !('IntersectionObserver' in window)) return;
  const links = Array.from(subnav.querySelectorAll('a[href^="#"]'));
  const byId = new Map(links.map((link) => [link.getAttribute('href').slice(1), link]));
  const sections = links.map((link) => document.getElementById(link.getAttribute('href').slice(1))).filter(Boolean);
  let current = null;

  function mark(id) {
    if (id === current) return;
    current = id;
    links.forEach((link) => {
      const active = link.getAttribute('href') === `#${id}`;
      link.classList.toggle('is-current', active);
      if (active) link.setAttribute('aria-current', 'true');
      else link.removeAttribute('aria-current');
    });
    const active = byId.get(id);
    if (active) {
      const list = active.closest('ul');
      const left = active.offsetLeft - 24;
      if (list && (active.offsetLeft < list.scrollLeft || active.offsetLeft + active.offsetWidth > list.scrollLeft + list.clientWidth)) {
        list.scrollTo({ left, behavior: reduceMotion ? 'auto' : 'smooth' });
      }
    }
  }

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) mark(entry.target.id);
    });
  }, { rootMargin: '-30% 0px -60% 0px' });

  sections.forEach((section) => observer.observe(section));
})();

/* Framework filter on the consulting page. */
filterButtons.forEach((button) => {
  button.addEventListener('click', () => {
    const filter = button.dataset.filter;

    filterButtons.forEach((currentButton) => {
      const active = currentButton === button;
      currentButton.classList.toggle('active', active);
      currentButton.setAttribute('aria-pressed', String(active));
    });

    capabilityCards.forEach((card) => {
      const tags = card.dataset.tags.split(' ');
      const shouldShow = filter === 'all' || tags.includes(filter);
      card.classList.toggle('is-hidden', !shouldShow);
    });
  });
});


/* ------------------------------------------------------------------------
   Subscription calculators. selyvo core: platform fee, one user licence
   with every module, optional L1 support (AI is paid by use, outside the
   estimate). ZAPRO: its own price list, licences by
   area plus add-ons. Both share the platform fee, L1 support, the annual
   billing discount and the enterprise threshold.
   ------------------------------------------------------------------------ */
const ESTIMATE_KEY = 'nwm-estimate';
const PRODUCT_NAMES = { core: 'selyvo core', zapro: 'ZAPRO' };
const CALC_SHARED = {
  platformBase: 10000,
  platformBlockCost: 5000,
  platformIncluded: 250,
  platformBlockUsers: 250,
  enterpriseThreshold: 120000,
  discountStep: 100000,
  discountPerStep: 0.035,
  discountMax: 0.42,
  l1Monthly: 1000,
  l1Annual: 11000,
  l1BlockUsers: 100
};
const CALC_CONFIG = {
  core: {
    userKeys: ['users'],
    prices: { users: { monthly: 25, annual: 275, unit: 'user' } }
  },
  zapro: {
    userKeys: ['o2c', 's2cp2p', 'inventory', 'te'],
    prices: {
      o2c: { monthly: 50, annual: 550, unit: 'user' },
      s2cp2p: { monthly: 50, annual: 550, unit: 'user' },
      inventory: { monthly: 25, annual: 275, unit: 'user' },
      te: { monthly: 10, annual: 110, unit: 'user' },
      vendorOnboarding: { annual: 7, unit: 'vendor', billingIndependent: true }
    }
  }
};
const euroFormatter = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 });

function initCalculator(calculator) {
  const product = calculator.dataset.calculator;
  const config = CALC_CONFIG[product];
  if (!config) return;
  const S = CALC_SHARED;
  const billingInputs = Array.from(calculator.querySelectorAll('input[data-billing]'));
  const quantityInputs = Array.from(calculator.querySelectorAll('[data-calc-input]'));
  const optionInputs = Array.from(calculator.querySelectorAll('[data-calc-option]'));
  const resetButton = calculator.querySelector('[data-calc-reset]');
  const totalHeading = calculator.querySelector('[data-total-heading]');
  const totalPrimary = calculator.querySelector('[data-total-primary]');
  const totalSecondary = calculator.querySelector('[data-total-secondary]');
  const totalTercier = calculator.querySelector('[data-total-tercier]');
  const pricingNote = calculator.querySelector('[data-pricing-note]');
  const enterprisePriceButton = calculator.querySelector('[data-enterprise-price]');
  const l1SupportBasis = calculator.querySelector('[data-l1-support-basis]');
  const platformFeeLabel = calculator.querySelector('[data-platform-fee-label]');
  const platformFeeBasis = calculator.querySelector('[data-platform-fee-basis]');

  const currentBillingMode = () => billingInputs.find((input) => input.checked)?.value || 'annual';
  const safeQuantity = (input) => {
    const value = Number.parseInt(input.value, 10);
    return Number.isFinite(value) && value > 0 ? value : 0;
  };
  const quantityFor = (key) => {
    const input = quantityInputs.find((item) => item.dataset.calcInput === key);
    return input ? safeQuantity(input) : 0;
  };
  const totalUserCount = () => config.userKeys.reduce((sum, key) => sum + quantityFor(key), 0);
  const platformAdditionalBlocks = () => {
    const users = totalUserCount();
    return users > S.platformIncluded ? Math.ceil((users - S.platformIncluded) / S.platformBlockUsers) : 0;
  };
  const platformAnnualCost = () => S.platformBase + platformAdditionalBlocks() * S.platformBlockCost;
  const l1SupportBlocks = () => {
    const users = totalUserCount();
    return users > 0 ? Math.ceil(users / S.l1BlockUsers) : 0;
  };
  const isOptionSelected = (key) => {
    const input = optionInputs.find((item) => item.dataset.calcOption === key);
    return Boolean(input && input.checked);
  };
  const l1SupportCost = (billingMode) => {
    if (!isOptionSelected('l1Support')) return 0;
    const blocks = l1SupportBlocks();
    if (blocks === 0) return 0;
    return billingMode === 'monthly' ? blocks * S.l1Monthly * 12 : blocks * S.l1Annual;
  };
  const annualItemCost = (key, quantity, billingMode) => {
    const price = config.prices[key];
    if (!price) return 0;
    if (price.billingIndependent) return quantity * price.annual;
    return billingMode === 'monthly' ? quantity * price.monthly * 12 : quantity * price.annual;
  };
  const preDiscountTotal = (billingMode) => quantityInputs.reduce(
    (sum, input) => sum + annualItemCost(input.dataset.calcInput, safeQuantity(input), billingMode),
    platformAnnualCost()
  ) + l1SupportCost(billingMode);
  const discountRate = (value) => Math.min((value > 0 ? Math.floor(value / S.discountStep) : 0) * S.discountPerStep, S.discountMax);
  const discountLabel = (rate) => `${Math.round(rate * 1000) / 10}% annual discount`;
  const discountAmount = (billingMode, value) => (billingMode === 'annual' ? Math.round(value * discountRate(value)) : 0);
  const totalFor = (billingMode) => {
    const value = preDiscountTotal(billingMode);
    return value - discountAmount(billingMode, value);
  };

  function updateRateLabels(billingMode) {
    Object.entries(config.prices).forEach(([key, price]) => {
      const label = calculator.querySelector(`[data-rate-label="${key}"]`);
      if (!label) return;
      if (price.billingIndependent) {
        label.textContent = `${euroFormatter.format(price.annual)} per onboarded ${price.unit}`;
        return;
      }
      label.textContent = billingMode === 'monthly'
        ? `${euroFormatter.format(price.monthly)} per ${price.unit} / month`
        : `${euroFormatter.format(price.annual)} per ${price.unit} / year`;
    });
    const l1Label = calculator.querySelector('[data-rate-label="l1Support"]');
    if (l1Label) {
      l1Label.textContent = billingMode === 'monthly'
        ? `${euroFormatter.format(S.l1Monthly)} per month per 100 users`
        : `${euroFormatter.format(S.l1Annual)} per year per 100 users`;
    }
  }

  function update() {
    const billingMode = currentBillingMode();
    const platformCost = platformAnnualCost();
    let annualValue = platformCost;
    updateRateLabels(billingMode);

    const platformOutput = calculator.querySelector('[data-total="platform"]');
    if (platformOutput) platformOutput.textContent = euroFormatter.format(platformCost);
    if (platformFeeLabel) platformFeeLabel.textContent = `${euroFormatter.format(platformCost)} / year`;
    if (platformFeeBasis) {
      const users = totalUserCount();
      const extra = platformAdditionalBlocks();
      platformFeeBasis.textContent = extra > 0
        ? `${users} users need ${extra} additional block${extra === 1 ? '' : 's'} of 250 users (+ ${euroFormatter.format(extra * S.platformBlockCost)} a year).`
        : `Covers the first 250 users in total; each started block of 250 more adds ${euroFormatter.format(S.platformBlockCost)} a year.`;
    }

    quantityInputs.forEach((input) => {
      const key = input.dataset.calcInput;
      const cost = annualItemCost(key, safeQuantity(input), billingMode);
      annualValue += cost;
      const output = calculator.querySelector(`[data-total="${key}"]`);
      if (output) output.textContent = euroFormatter.format(cost);
    });

    const l1Cost = l1SupportCost(billingMode);
    annualValue += l1Cost;
    const l1Output = calculator.querySelector('[data-total="l1Support"]');
    if (l1Output) l1Output.textContent = euroFormatter.format(l1Cost);
    if (l1SupportBasis) {
      const users = totalUserCount();
      const blocks = l1SupportBlocks();
      l1SupportBasis.textContent = isOptionSelected('l1Support')
        ? blocks > 0
          ? `For ${users} user${users === 1 ? '' : 's'} in total: ${blocks} block${blocks === 1 ? '' : 's'} of 100 users, ${euroFormatter.format(l1Cost)} a year.`
          : 'Selected. Enter user numbers to price it.'
        : 'Optional. Priced per started block of 100 users, counted across all user licences.';
    }

    const rate = discountRate(annualValue);
    const discount = discountAmount(billingMode, annualValue);
    const net = annualValue - discount;
    const discountOutput = calculator.querySelector('[data-total="discount"]');
    const discountRow = calculator.querySelector('[data-discount-row]');
    if (discountOutput) discountOutput.textContent = discount > 0 ? `-${euroFormatter.format(discount)}` : euroFormatter.format(0);
    if (discountRow) discountRow.hidden = !(billingMode === 'annual' && discount > 0);

    const saving = totalFor('monthly') - totalFor('annual');
    const monthlyValue = Math.round(net / 12);
    if (billingMode === 'annual') {
      if (totalHeading) totalHeading.textContent = 'Estimated annual value';
      if (totalPrimary) totalPrimary.textContent = `${euroFormatter.format(net)} / year`;
      if (totalSecondary) totalSecondary.textContent = discount > 0 ? `After ${discountLabel(rate)}.` : '';
      if (totalTercier) totalTercier.textContent = `Equivalent to ${euroFormatter.format(monthlyValue)} / month`;
    } else {
      if (totalHeading) totalHeading.textContent = 'Estimated monthly value';
      if (totalPrimary) totalPrimary.textContent = `${euroFormatter.format(monthlyValue)} / month`;
      if (totalSecondary) totalSecondary.textContent = '';
      if (totalTercier) totalTercier.textContent = `Annualised value ${euroFormatter.format(net)} / year`;
    }
    if (enterprisePriceButton) enterprisePriceButton.hidden = !(net > S.enterpriseThreshold);
    if (pricingNote) {
      if (billingMode === 'annual' && discount > 0) {
        pricingNote.textContent = `Annual billing discount: ${discountLabel(rate)} on the pre-discount annual value of ${euroFormatter.format(annualValue)}, reducing the estimate by ${euroFormatter.format(discount)}.`;
      } else if (saving > 0) {
        pricingNote.textContent = billingMode === 'annual'
          ? `Annual rates save ${euroFormatter.format(saving)} a year compared with paying monthly. Annual billing also earns 3.5% for each full ${euroFormatter.format(S.discountStep)} of pre-discount annual value, up to ${Math.round(S.discountMax * 100)}%.`
          : `Annual rates would reduce this subscription by ${euroFormatter.format(saving)} a year. The annual billing discount applies only with annual rates.`;
      } else {
        pricingNote.textContent = `Enter user numbers to compare monthly and annual billing. With annual rates, each full ${euroFormatter.format(S.discountStep)} of pre-discount annual value earns 3.5% off, up to ${Math.round(S.discountMax * 100)}%.`;
      }
    }
  }

  function snapshot() {
    const text = (selector) => {
      const element = calculator.querySelector(selector);
      return element ? element.textContent.replace(/\s+/g, ' ').trim() : '';
    };
    const isZapro = product === 'zapro';
    return {
      product,
      productName: PRODUCT_NAMES[product],
      billingBasis: currentBillingMode(),
      coreUsers: isZapro ? '' : String(quantityFor('users')),
      coreUsersCost: isZapro ? '' : text('[data-total="users"]'),
      o2cUsers: isZapro ? String(quantityFor('o2c')) : '',
      s2cP2pUsers: isZapro ? String(quantityFor('s2cp2p')) : '',
      inventoryUsers: isZapro ? String(quantityFor('inventory')) : '',
      teUsers: isZapro ? String(quantityFor('te')) : '',
      vendorOnboardingCount: isZapro ? String(quantityFor('vendorOnboarding')) : '',
      l1SupportSelected: isOptionSelected('l1Support') ? 'Yes' : 'No',
      totalUsers: String(totalUserCount()),
      platformFee: text('[data-total="platform"]'),
      o2cCost: isZapro ? text('[data-total="o2c"]') : '',
      s2cP2pCost: isZapro ? text('[data-total="s2cp2p"]') : '',
      inventoryCost: isZapro ? text('[data-total="inventory"]') : '',
      teCost: isZapro ? text('[data-total="te"]') : '',
      vendorOnboardingCost: isZapro ? text('[data-total="vendorOnboarding"]') : '',
      l1SupportCost: text('[data-total="l1Support"]'),
      discount: text('[data-total="discount"]'),
      primaryTotal: text('[data-total-primary]'),
      referenceTotal: text('[data-total-tercier]'),
      note: text('[data-pricing-note]')
    };
  }

  function rememberEstimate() {
    try {
      sessionStorage.setItem(ESTIMATE_KEY, JSON.stringify(snapshot()));
    } catch (error) {
      /* Storage can be unavailable (private mode); the form then asks for details instead. */
    }
  }

  quantityInputs.forEach((input) => {
    input.addEventListener('input', update);
    input.addEventListener('blur', () => {
      if (safeQuantity(input) !== Number.parseInt(input.value, 10)) input.value = safeQuantity(input);
      update();
    });
  });
  optionInputs.forEach((input) => input.addEventListener('change', update));
  billingInputs.forEach((input) => input.addEventListener('change', update));
  if (resetButton) {
    resetButton.addEventListener('click', () => {
      quantityInputs.forEach((input) => { input.value = '0'; });
      optionInputs.forEach((input) => { input.checked = false; });
      update();
    });
  }
  calculator.querySelectorAll('[data-estimate-link]').forEach((link) => link.addEventListener('click', rememberEstimate));
  // The estimate on the home page opens this calculator with its number of users (pricing.html?users=N).
  if (product === 'core') {
    const users = Number.parseInt(new URLSearchParams(window.location.search).get('users') || '', 10);
    const input = quantityInputs.find((item) => item.dataset.calcInput === 'users');
    if (input && Number.isFinite(users) && users > 0 && users <= 100000) input.value = users;
  }
  update();
}

document.querySelectorAll('[data-calculator]').forEach(initCalculator);


/* ------------------------------------------------------------------------
   The main challenge box on the contact form can be filled from the problem
   table and from the route question. Text the visitor typed is never replaced.
   ------------------------------------------------------------------------ */
const goalParts = {};
let goalFilled = '';

function fillGoal(part, text) {
  const goal = document.getElementById('proposal-goal');
  if (!goal) return;
  if (goal.value.trim() && goal.value !== goalFilled) return;
  goalParts[part] = text;
  goalFilled = ['problems', 'priority'].map((key) => goalParts[key]).filter(Boolean).join('\n');
  goal.value = goalFilled;
}


/* ------------------------------------------------------------------------
   Proposal request form (Netlify Forms). The main challenge, the needs
   ticked, the offering of interest and, when the visitor includes it, the
   calculator estimate saved on the pricing page are submitted together.
   ------------------------------------------------------------------------ */
(function () {
  const proposalForm = document.getElementById('proposalRequestForm');
  if (!proposalForm) return;

  const businessNeedInputs = Array.from(proposalForm.querySelectorAll('input[name="business_needs"]'));
  const offeringSelect = proposalForm.querySelector('select[name="offering_interest"]');
  const attachBox = proposalForm.querySelector('[data-estimate-attach]');
  const includeInput = proposalForm.querySelector('[data-include-estimate]');
  const estimateSummary = proposalForm.querySelector('[data-estimate-summary]');
  const more = proposalForm.querySelector('[data-form-more]');
  const offeringValues = {
    'selyvo-market': 'selyvo market',
    'selyvo-core': 'selyvo core',
    core: 'selyvo core',
    zapro: 'ZAPRO',
    consulting: 'NuWayMind Consulting'
  };

  function storedEstimate() {
    try {
      const raw = sessionStorage.getItem(ESTIMATE_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch (error) {
      return null;
    }
  }

  function setHiddenValue(id, value) {
    const field = document.getElementById(id);
    if (field) field.value = value == null ? '' : String(value);
  }

  function selectedBusinessNeeds() {
    return businessNeedInputs.filter((input) => input.checked).map((input) => input.value);
  }

  function setBusinessNeed(needNumber) {
    const match = businessNeedInputs.find((input) => input.getAttribute('data-need-number') === String(needNumber));
    if (match) match.checked = true;
  }

  function setOffering(key) {
    if (!offeringSelect || !offeringValues[key]) return;
    offeringSelect.value = offeringValues[key];
  }

  function buildCalculatorContext(data) {
    if (data.product === 'core') {
      return [
        `Platform: ${data.productName}`,
        `Billing basis: ${data.billingBasis}`,
        `Users (every module included): ${data.coreUsers}`,
        `L1 support: ${data.l1SupportSelected}`,
        `Platform fee: ${data.platformFee || 'Not calculated'}`,
        `Discount: ${data.discount || 'Not applied'}`,
        `Total: ${data.primaryTotal || 'Not calculated'}`,
        data.referenceTotal || '',
        'AI: paid by use'
      ].filter(Boolean).join(' | ');
    }
    return [
      `Platform: ${data.productName}`,
      `Billing basis: ${data.billingBasis}`,
      `O2C users: ${data.o2cUsers}`,
      `S2C + P2P users: ${data.s2cP2pUsers}`,
      `Inventory users: ${data.inventoryUsers}`,
      `T&E users: ${data.teUsers}`,
      `Vendor onboarding: ${data.vendorOnboardingCount}`,
      `L1 support: ${data.l1SupportSelected}`,
      `Total users: ${data.totalUsers}`,
      `Platform fee: ${data.platformFee || 'Not calculated'}`,
      `Discount: ${data.discount || 'Not applied'}`,
      `Total: ${data.primaryTotal || 'Not calculated'}`,
      data.referenceTotal || ''
    ].filter(Boolean).join(' | ');
  }

  function estimateLabel(data) {
    return `${data.productName}, ${data.totalUsers} users: ${data.primaryTotal} (${data.billingBasis} billing)`;
  }

  function sync() {
    const needs = selectedBusinessNeeds();
    // Needs ticked by a link, a button or the problem table stay in view.
    if (needs.length && more && !more.open) more.open = true;
    const estimate = storedEstimate();
    if (attachBox) attachBox.hidden = !estimate;
    if (estimate && estimateSummary) estimateSummary.textContent = estimateLabel(estimate);
    const includeEstimate = Boolean(estimate && includeInput && includeInput.checked);
    const context = includeEstimate ? buildCalculatorContext(estimate) : '';

    setHiddenValue('nf_business_needs_summary', needs.length ? needs.join(' | ') : 'Not selected');
    setHiddenValue('nf_calc_product', includeEstimate ? estimate.productName : '');
    setHiddenValue('nf_calc_billing_basis', includeEstimate ? estimate.billingBasis : '');
    setHiddenValue('nf_calc_core_users', includeEstimate ? estimate.coreUsers || '' : '');
    setHiddenValue('nf_calc_core_users_cost', includeEstimate ? estimate.coreUsersCost || '' : '');
    setHiddenValue('nf_calc_o2c_users', includeEstimate ? estimate.o2cUsers : '');
    setHiddenValue('nf_calc_s2c_p2p_users', includeEstimate ? estimate.s2cP2pUsers : '');
    setHiddenValue('nf_calc_inventory_users', includeEstimate ? estimate.inventoryUsers : '');
    setHiddenValue('nf_calc_te_users', includeEstimate ? estimate.teUsers : '');
    setHiddenValue('nf_calc_vendor_onboarding_count', includeEstimate ? estimate.vendorOnboardingCount : '');
    setHiddenValue('nf_calc_l1_support_selected', includeEstimate ? estimate.l1SupportSelected : '');
    setHiddenValue('nf_calc_total_users', includeEstimate ? estimate.totalUsers : '');
    setHiddenValue('nf_calc_platform_fee', includeEstimate ? estimate.platformFee : '');
    setHiddenValue('nf_calc_o2c_cost', includeEstimate ? estimate.o2cCost : '');
    setHiddenValue('nf_calc_s2c_p2p_cost', includeEstimate ? estimate.s2cP2pCost : '');
    setHiddenValue('nf_calc_inventory_cost', includeEstimate ? estimate.inventoryCost : '');
    setHiddenValue('nf_calc_te_cost', includeEstimate ? estimate.teCost : '');
    setHiddenValue('nf_calc_vendor_onboarding_cost', includeEstimate ? estimate.vendorOnboardingCost : '');
    setHiddenValue('nf_calc_l1_support_cost', includeEstimate ? estimate.l1SupportCost : '');
    setHiddenValue('nf_calc_discount', includeEstimate ? estimate.discount : '');
    setHiddenValue('nf_calc_primary_total', includeEstimate ? estimate.primaryTotal : '');
    setHiddenValue('nf_calc_reference_total', includeEstimate ? estimate.referenceTotal : '');
    setHiddenValue('nf_calc_note', includeEstimate ? estimate.note : '');
    setHiddenValue('nf_question_6_calculator_context', includeEstimate ? context : (estimate ? 'Estimate not included' : 'No estimate made'));
    setHiddenValue('nf_calc_summary', [
      `Business needs: ${needs.length ? needs.join(', ') : 'Not selected'}`,
      offeringSelect && offeringSelect.value ? `Interested in: ${offeringSelect.value}` : '',
      includeEstimate ? `Calculator estimate: ${context}` : 'Calculator estimate: not included'
    ].filter(Boolean).join(' | '));
  }

  const params = new URLSearchParams(window.location.search);
  if (params.get('need')) setBusinessNeed(params.get('need'));
  if (params.get('offering')) setOffering(params.get('offering'));

  // Arriving from "Request a proposal from this estimate": the estimate is included unless the visitor unticks it.
  const estimate = storedEstimate();
  if (estimate && params.get('need') === '6') {
    if (includeInput) includeInput.checked = true;
    if (offeringSelect && !offeringSelect.value) setOffering(estimate.product);
  }

  document.querySelectorAll('[data-proposal-need]').forEach((trigger) => {
    trigger.addEventListener('click', () => {
      setBusinessNeed(trigger.getAttribute('data-proposal-need'));
      if (trigger.dataset.offering) setOffering(trigger.dataset.offering);
      sync();
    });
  });

  businessNeedInputs.forEach((input) => input.addEventListener('change', sync));
  if (offeringSelect) offeringSelect.addEventListener('change', sync);
  if (includeInput) includeInput.addEventListener('change', sync);
  proposalForm.addEventListener('submit', sync);

  sync();
})();


/* ------------------------------------------------------------------------
   Tabs: one deal step, workspace, area or screen at a time. Arrow
   keys move between tabs; a link to a panel's id opens that panel.
   ------------------------------------------------------------------------ */
function initTabs(root) {
  const list = root.querySelector('[role="tablist"]');
  if (!list) return;
  const tabs = Array.from(list.querySelectorAll('[role="tab"]'));
  const panels = tabs.map((tab) => document.getElementById(tab.getAttribute('aria-controls')));
  const vertical = list.getAttribute('aria-orientation') === 'vertical';
  const current = () => Math.max(0, tabs.findIndex((tab) => tab.getAttribute('aria-selected') === 'true'));

  function select(index, focus) {
    tabs.forEach((tab, i) => {
      const on = i === index;
      tab.setAttribute('aria-selected', on ? 'true' : 'false');
      tab.tabIndex = on ? 0 : -1;
      if (panels[i]) panels[i].hidden = !on;
    });
    const tab = tabs[index];
    if (focus) tab.focus();
    // keep the chosen tab in view when the list scrolls sideways (phones)
    if (list.scrollWidth > list.clientWidth) {
      const left = tab.offsetLeft - (list.clientWidth - tab.offsetWidth) / 2;
      list.scrollTo({ left: Math.max(0, left), behavior: reduceMotion ? 'auto' : 'smooth' });
    }
  }

  tabs.forEach((tab, i) => {
    tab.addEventListener('click', () => select(i));
    tab.addEventListener('keydown', (event) => {
      const back = vertical ? 'ArrowUp' : 'ArrowLeft';
      const forward = vertical ? 'ArrowDown' : 'ArrowRight';
      let next = null;
      if (event.key === forward) next = (i + 1) % tabs.length;
      else if (event.key === back) next = (i - 1 + tabs.length) % tabs.length;
      else if (event.key === 'Home') next = 0;
      else if (event.key === 'End') next = tabs.length - 1;
      if (next === null) return;
      event.preventDefault();
      select(next, true);
    });
  });

  root.querySelectorAll('[data-tab-next]').forEach((button) => {
    button.addEventListener('click', () => {
      const next = Math.min(current() + 1, tabs.length - 1);
      select(next);
      const panel = panels[next];
      const focusTarget = panel && panel.querySelector('[data-tab-next], a.deal-next');
      if (focusTarget) focusTarget.focus({ preventScroll: true });
    });
  });

  function openFromHash(scroll) {
    const id = decodeURIComponent(window.location.hash.slice(1));
    if (!id) return false;
    const target = document.getElementById(id);
    const index = target ? panels.findIndex((panel) => panel && (panel === target || panel.contains(target))) : -1;
    if (index < 0) return false;
    select(index);
    if (scroll) root.scrollIntoView({ block: 'start', behavior: reduceMotion ? 'auto' : 'smooth' });
    return true;
  }

  root.classList.add('is-ready');
  if (openFromHash(false)) {
    window.requestAnimationFrame(() => root.scrollIntoView({ block: 'start' }));
  }
  window.addEventListener('hashchange', () => openFromHash(true));
}

document.querySelectorAll('[data-tabs]').forEach(initTabs);


/* ------------------------------------------------------------------------
   The example assessment: the bars show maturity or satisfaction.
   ------------------------------------------------------------------------ */
document.querySelectorAll('[data-report]').forEach((report) => {
  const buttons = Array.from(report.querySelectorAll('[data-report-show]'));
  const legend = report.querySelector('[data-report-legend]');
  buttons.forEach((button) => {
    button.addEventListener('click', () => {
      const satisfaction = button.dataset.reportShow === 'satisfaction';
      report.classList.toggle('is-sat', satisfaction);
      buttons.forEach((item) => item.setAttribute('aria-pressed', item === button ? 'true' : 'false'));
      if (legend) legend.textContent = satisfaction ? 'Bars show satisfaction, in %' : 'Bars show maturity, out of 5';
    });
  });
});


/* ------------------------------------------------------------------------
   The selyvo core estimate on the home page: the same reckoning as the
   pricing calculator (annual rates, platform fee, annual discount), without
   the optional L1 support.
   ------------------------------------------------------------------------ */
document.querySelectorAll('[data-estimator]').forEach((root) => {
  const range = root.querySelector('[data-est-range]');
  if (!range) return;
  const usersOut = root.querySelector('[data-est-users]');
  const totalOut = root.querySelector('[data-est-total]');
  const basisOut = root.querySelector('[data-est-basis]');
  const perOut = root.querySelector('[data-est-per]');
  const enterprise = root.querySelector('[data-est-enterprise]');
  const link = root.querySelector('[data-est-link]');
  const S = CALC_SHARED;
  const userPrice = CALC_CONFIG.core.prices.users.annual;

  function update() {
    const users = Math.max(1, Number.parseInt(range.value, 10) || 1);
    const extra = users > S.platformIncluded ? Math.ceil((users - S.platformIncluded) / S.platformBlockUsers) : 0;
    const value = S.platformBase + extra * S.platformBlockCost + users * userPrice;
    const rate = Math.min(Math.floor(value / S.discountStep) * S.discountPerStep, S.discountMax);
    const total = value - Math.round(value * rate);
    usersOut.textContent = users.toLocaleString('en-US');
    totalOut.textContent = euroFormatter.format(total);
    basisOut.textContent = rate > 0
      ? `a year on annual rates, after ${Math.round(rate * 1000) / 10}% annual discount`
      : 'a year on annual rates';
    perOut.textContent = `About ${euroFormatter.format(total / 12 / users)} per person a month, with the platform and every module.`;
    if (enterprise) enterprise.hidden = !(total > S.enterpriseThreshold);
    if (link) link.href = `pricing.html?users=${users}#core-calculator`;
    const min = Number(range.min) || 0;
    const max = Number(range.max) || 100;
    range.style.setProperty('--fill', `${((users - min) / (max - min)) * 100}%`);
  }

  range.addEventListener('input', update);
  update();
});



/* ------------------------------------------------------------------------
   Where it hurts: the problem table. The area buttons show one area at a
   time; ticked problems are counted by the offer that solves them, and
   "Talk to us about these" carries them into the contact form below.
   ------------------------------------------------------------------------ */
document.querySelectorAll('[data-pains]').forEach((root) => {
  const groups = Array.from(root.querySelectorAll('tbody[data-area]'));
  const filters = Array.from(root.querySelectorAll('[data-pains-filter]'));
  const boxes = Array.from(root.querySelectorAll('input[data-by]'));
  const status = root.querySelector('[data-pains-status]');
  const tally = root.querySelector('[data-pains-tally]');
  const cta = root.querySelector('[data-pains-cta]');
  const clear = root.querySelector('[data-pains-clear]');
  const names = { s: 'selyvo core', m: 'selyvo market', z: 'ZAPRO', c: 'Consulting' };
  const order = ['s', 'm', 'z', 'c'];
  const more = root.querySelector('[data-pains-more]');
  const first = Number.parseInt(root.dataset.painsFirst || '0', 10) || groups.length;
  const hint = status ? status.textContent : '';
  let area = 'all';
  let all = false;

  /* At first the first areas are shown, with "Show all" under them; an area button shows that area alone,
     and pressing "All" shows every area. */
  function show() {
    groups.forEach((group, i) => {
      group.hidden = area === 'all' ? !all && i >= first : group.dataset.area !== area;
    });
    if (more) more.hidden = area !== 'all' || all || groups.length <= first;
  }

  filters.forEach((button) => {
    button.addEventListener('click', () => {
      area = button.dataset.painsFilter;
      if (area === 'all') all = true;
      filters.forEach((other) => {
        const on = other === button;
        other.classList.toggle('active', on);
        other.setAttribute('aria-pressed', String(on));
      });
      show();
    });
  });

  if (more) {
    more.addEventListener('click', () => {
      all = true;
      show();
      const next = groups[first] && groups[first].querySelector('input[data-by]');
      if (next) next.focus();
    });
  }

  const ticked = () => boxes.filter((box) => box.checked);
  const problem = (box) => box.closest('label').textContent.trim();

  function update() {
    const on = ticked();
    boxes.forEach((box) => box.closest('tr').classList.toggle('is-ticked', box.checked));
    const n = on.length;
    tally.hidden = cta.hidden = clear.hidden = n === 0;
    if (!n) {
      status.textContent = hint;
      tally.textContent = '';
      countRoutes({}, 0);
      return;
    }
    const counts = {};
    on.forEach((box) => box.dataset.by.split('').forEach((key) => { counts[key] = (counts[key] || 0) + 1; }));
    const keys = Object.keys(counts).sort((a, b) => counts[b] - counts[a] || order.indexOf(a) - order.indexOf(b));
    status.textContent = n === 1
      ? 'You recognise 1 problem, and it has an answer.'
      : `You recognise ${n} problems, and each one has an answer.`;
    tally.innerHTML = keys.map((key) => `<li>${names[key]}${n > 1 ? `<b>${counts[key]} of ${n}</b>` : ''}</li>`).join('');
    cta.textContent = n === 1 ? 'Talk to us about this' : 'Talk to us about these';
    countRoutes(counts, n);
  }

  /* The route cards under the table show how many of the ticked problems each route solves. */
  function countRoutes(counts, n) {
    document.querySelectorAll('[data-route]').forEach((card) => {
      const line = card.querySelector('[data-route-count]');
      if (!line) return;
      const k = n ? counts[card.dataset.route] || 0 : 0;
      line.hidden = !n;
      line.textContent = !n ? '' : k ? `Solves ${k} of the ${n} problem${n === 1 ? '' : 's'} you ticked` : 'None of the problems you ticked';
      card.classList.toggle('is-counted', Boolean(n && k));
    });
  }

  boxes.forEach((box) => box.addEventListener('change', update));

  clear.addEventListener('click', () => {
    boxes.forEach((box) => { box.checked = false; });
    update();
    const visible = groups.find((group) => !group.hidden);
    const box = visible && visible.querySelector('input[data-by]');
    if (box) box.focus();
  });

  cta.addEventListener('click', () => {
    const on = ticked();
    fillGoal('problems', `Problems we recognise:\n${on.map((box) => `- ${problem(box)}`).join('\n')}`);
    new Set(on.map((box) => box.dataset.need)).forEach((need) => {
      const input = document.querySelector(`input[name="business_needs"][data-need-number="${need}"]`);
      if (input && !input.checked) {
        input.checked = true;
        input.dispatchEvent(new Event('change', { bubbles: true }));
      }
    });
  });

  show();
  update();
});


/* ------------------------------------------------------------------------
   Which route fits: one question picks where to start. Consulting is chosen
   at first and its card is marked; once the visitor picks, the matching
   cards are marked, the others step back, and "Discuss your priorities"
   carries the visitor's answer into the contact form.
   ------------------------------------------------------------------------ */
document.querySelectorAll('[data-routes-guide]').forEach((guide) => {
  const options = Array.from(guide.querySelectorAll('input[name="route-priority"]'));
  const answers = Array.from(guide.querySelectorAll('[data-answer]'));
  const cards = Array.from(guide.querySelectorAll('[data-route]'));
  const cta = guide.querySelector('[data-routes-cta]');
  const offering = { c: 'NuWayMind Consulting', m: 'selyvo market' };
  let chosenByVisitor = false;

  function chosen() {
    return options.find((option) => option.checked) || null;
  }

  function update() {
    const pick = chosen();
    answers.forEach((answer) => { answer.hidden = !pick || answer.dataset.answer !== pick.value; });
    cards.forEach((card) => {
      const match = Boolean(pick && pick.dataset.routes.includes(card.dataset.route));
      card.classList.toggle('is-match', match);
      card.classList.toggle('is-other', chosenByVisitor && Boolean(pick) && !match);
    });
    guide.classList.toggle('has-pick', Boolean(pick));
  }

  options.forEach((option) => option.addEventListener('change', () => {
    chosenByVisitor = true;
    update();
  }));

  if (cta) {
    cta.addEventListener('click', () => {
      const pick = chosen();
      if (!pick || !chosenByVisitor) return;
      fillGoal('priority', `What matters most first: ${pick.closest('label').textContent.trim()}.`);
      const select = document.getElementById('proposal-offering');
      const want = offering[pick.dataset.routes];
      if (select && want && !select.value) {
        select.value = want;
        select.dispatchEvent(new Event('change', { bubbles: true }));
      }
    });
  }

  update();
});
