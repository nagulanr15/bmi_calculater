(function () {
  'use strict';

  var BMI = window.BMICalculator;
  if (!BMI) {
    return;
  }

  var THEME_STORAGE_KEY = 'vitalmetric_theme';
  var HISTORY_STORAGE_KEY = 'vitalmetric_session_history';
  var MAX_HISTORY_ITEMS = 20;

  var state = {
    unitSystem: 'metric',
    gender: 'male',
    history: [],
    animationFrameId: null,
    displayedBmi: 0
  };

  var dom = {
    html: document.documentElement,
    themeToggle: document.getElementById('theme-toggle'),
    themeLabel: document.getElementById('theme-label'),
    printBtn: document.getElementById('print-btn'),
    tabMetric: document.getElementById('tab-metric'),
    tabUs: document.getElementById('tab-us'),
    metricFields: document.getElementById('metric-fields'),
    usFields: document.getElementById('us-fields'),
    form: document.getElementById('bmi-form'),
    ageGroup: document.getElementById('age-group'),
    ageInput: document.getElementById('age-input'),
    ageError: document.getElementById('age-error'),
    genderPills: document.querySelectorAll('.gender-pill'),
    weightGroup: document.getElementById('weight-group'),
    heightGroup: document.getElementById('height-group'),
    weightInput: document.getElementById('weight-input'),
    heightInput: document.getElementById('height-input'),
    weightError: document.getElementById('weight-error'),
    heightError: document.getElementById('height-error'),
    weightUsGroup: document.getElementById('weight-us-group'),
    heightUsGroup: document.getElementById('height-us-group'),
    weightLbsInput: document.getElementById('weight-lbs-input'),
    heightFtInput: document.getElementById('height-ft-input'),
    heightInInput: document.getElementById('height-in-input'),
    weightUsError: document.getElementById('weight-us-error'),
    heightUsError: document.getElementById('height-us-error'),
    resetBtn: document.getElementById('reset-btn'),
    runSampleBtn: document.getElementById('run-sample-btn'),
    sampleChips: document.getElementById('sample-chips'),
    resultEmpty: document.getElementById('result-empty'),
    resultCard: document.getElementById('result-card'),
    resultContent: document.getElementById('result-content'),
    bmiValue: document.getElementById('bmi-value'),
    subclassLabel: document.getElementById('subclass-label'),
    categoryBadge: document.getElementById('category-badge'),
    categoryLabel: document.getElementById('category-label'),
    scaleMarker: document.getElementById('scale-marker'),
    metricHealthy: document.getElementById('metric-healthy'),
    metricPrime: document.getElementById('metric-prime'),
    metricPonderal: document.getElementById('metric-ponderal'),
    explanationBox: document.getElementById('explanation-box'),
    resultExplanation: document.getElementById('result-explanation'),
    ageContextNote: document.getElementById('age-context-note'),
    dietCard: document.getElementById('diet-card'),
    dietTabs: document.querySelectorAll('.diet-tab'),
    dietTitle: document.getElementById('diet-title'),
    dietCalorie: document.getElementById('diet-calorie'),
    dietMacros: document.getElementById('diet-macros'),
    dietMeals: document.getElementById('diet-meals'),
    dietHabits: document.getElementById('diet-habits'),
    categoryItems: document.querySelectorAll('.category-item'),
    whoTableRows: document.querySelectorAll('#who-table-body tr'),
    guideTabs: document.querySelectorAll('.guide-tab'),
    guidePanels: document.querySelectorAll('.guide-panel'),
    historyCount: document.getElementById('history-count'),
    historyEmpty: document.getElementById('history-empty'),
    historyList: document.getElementById('history-list'),
    clearHistoryBtn: document.getElementById('clear-history-btn')
  };

  function safeStorageGet(storage, key) {
    try {
      return storage.getItem(key);
    } catch (e) {
      return null;
    }
  }

  function safeStorageSet(storage, key, value) {
    try {
      storage.setItem(key, value);
    } catch (e) {
      // Ignore storage quota or sandbox restrictions
    }
  }

  function safeStorageRemove(storage, key) {
    try {
      storage.removeItem(key);
    } catch (e) {
      // Ignore storage restrictions
    }
  }

  function applyTheme(theme) {
    var nextTheme = theme === 'dark' ? 'dark' : 'light';
    dom.html.setAttribute('data-theme', nextTheme);
    dom.themeToggle.setAttribute(
      'aria-label',
      nextTheme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'
    );
    dom.themeLabel.textContent = nextTheme === 'dark' ? 'Light Mode' : 'Dark Mode';
    safeStorageSet(window.localStorage, THEME_STORAGE_KEY, nextTheme);
  }

  function initTheme() {
    var saved = safeStorageGet(window.localStorage, THEME_STORAGE_KEY);
    if (saved === 'light' || saved === 'dark') {
      applyTheme(saved);
      return;
    }
    var prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    applyTheme(prefersDark ? 'dark' : 'light');
  }

  function setFieldError(groupEl, errorEl, message) {
    if (message) {
      groupEl.classList.add('has-error');
      errorEl.textContent = message;
    } else {
      groupEl.classList.remove('has-error');
      errorEl.textContent = '';
    }
  }

  function clearErrors() {
    setFieldError(dom.ageGroup, dom.ageError, '');
    setFieldError(dom.weightGroup, dom.weightError, '');
    setFieldError(dom.heightGroup, dom.heightError, '');
    setFieldError(dom.weightUsGroup, dom.weightUsError, '');
    setFieldError(dom.heightUsGroup, dom.heightUsError, '');
  }

  function readInputValue(inputEl) {
    if (inputEl.validity && inputEl.validity.badInput) {
      return 'INVALID_NUMBER';
    }
    return inputEl.value;
  }

  function setUnitSystem(unit) {
    state.unitSystem = unit === 'us' ? 'us' : 'metric';
    var isMetric = state.unitSystem === 'metric';

    dom.tabMetric.classList.toggle('is-active', isMetric);
    dom.tabMetric.setAttribute('aria-selected', String(isMetric));
    dom.tabUs.classList.toggle('is-active', !isMetric);
    dom.tabUs.setAttribute('aria-selected', String(!isMetric));

    dom.metricFields.classList.toggle('hidden', !isMetric);
    dom.usFields.classList.toggle('hidden', isMetric);
    clearErrors();
  }

  function setGender(gender) {
    state.gender = gender === 'female' ? 'female' : 'male';
    for (var i = 0; i < dom.genderPills.length; i += 1) {
      var pill = dom.genderPills[i];
      var active = pill.getAttribute('data-gender') === state.gender;
      pill.classList.toggle('is-active', active);
      pill.setAttribute('aria-pressed', String(active));
    }
  }

  function animateBmiNumber(targetBmi) {
    if (state.animationFrameId) {
      window.cancelAnimationFrame(state.animationFrameId);
    }

    var startValue = state.displayedBmi > 0 ? state.displayedBmi : targetBmi * 0.6;
    var duration = 260;
    var startTime = null;

    function step(timestamp) {
      if (!startTime) {
        startTime = timestamp;
      }
      var progress = Math.min((timestamp - startTime) / duration, 1);
      var eased = 1 - Math.pow(1 - progress, 3);
      var current = startValue + (targetBmi - startValue) * eased;
      state.displayedBmi = current;
      dom.bmiValue.textContent = current.toFixed(2);

      if (progress < 1) {
        state.animationFrameId = window.requestAnimationFrame(step);
      } else {
        state.displayedBmi = targetBmi;
        dom.bmiValue.textContent = targetBmi.toFixed(2);
        state.animationFrameId = null;
      }
    }

    state.animationFrameId = window.requestAnimationFrame(step);
  }

  function highlightReferenceCategory(categoryId, subclassId) {
    for (var i = 0; i < dom.categoryItems.length; i += 1) {
      var item = dom.categoryItems[i];
      item.classList.toggle('is-active', item.getAttribute('data-category') === categoryId);
    }
    for (var j = 0; j < dom.whoTableRows.length; j += 1) {
      var row = dom.whoTableRows[j];
      row.classList.toggle('is-active-row', row.getAttribute('data-subclass') === subclassId);
    }
  }

  function renderBulletList(listEl, items) {
    listEl.innerHTML = '';
    for (var i = 0; i < items.length; i += 1) {
      var li = document.createElement('li');
      li.textContent = items[i];
      listEl.appendChild(li);
    }
  }

  function renderDietPlan(conditionId) {
    var plan = BMI.DIET_PLANS[conditionId] || BMI.DIET_PLANS.normal;
    dom.dietCard.setAttribute('data-status', conditionId);
    dom.dietTitle.textContent = plan.title;
    dom.dietCalorie.textContent = plan.calorieStrategy;
    dom.dietMacros.textContent = plan.macros;
    renderBulletList(dom.dietMeals, plan.meals);
    renderBulletList(dom.dietHabits, plan.habits);

    for (var i = 0; i < dom.dietTabs.length; i += 1) {
      var tab = dom.dietTabs[i];
      var active = tab.getAttribute('data-diet') === conditionId;
      tab.classList.toggle('is-active', active);
      tab.setAttribute('aria-selected', String(active));
    }
  }

  function renderResult(result) {
    dom.resultEmpty.classList.add('hidden');
    dom.resultContent.classList.remove('hidden');

    dom.resultContent.classList.remove('is-updating');
    void dom.resultContent.offsetWidth;
    dom.resultContent.classList.add('is-updating');

    animateBmiNumber(result.bmi);

    dom.subclassLabel.textContent = 'WHO Sub-class: ' + result.detailedClass.label;
    dom.categoryBadge.setAttribute('data-status', result.category.id);
    dom.categoryLabel.textContent = result.category.label;
    dom.scaleMarker.style.left = result.scalePercent + '%';

    dom.metricHealthy.textContent =
      result.unitSystem === 'us'
        ? result.healthyRange.minLbs.toFixed(1) + ' – ' + result.healthyRange.maxLbs.toFixed(1) + ' lbs'
        : result.healthyRange.minKg.toFixed(1) + ' – ' + result.healthyRange.maxKg.toFixed(1) + ' kg';
    dom.metricPrime.textContent = result.bmiPrimeFormatted;
    dom.metricPonderal.textContent = result.ponderalIndexFormatted + ' kg/m³';

    dom.explanationBox.setAttribute('data-status', result.category.id);
    dom.resultExplanation.textContent = result.category.explanation;

    if (result.age !== null && result.age < 20) {
      dom.ageContextNote.textContent =
        'Note (Age ' + result.age + '): For children and teens aged 2–20, CDC BMI-for-age growth percentiles are recommended alongside adult cutoffs.';
      dom.ageContextNote.classList.remove('hidden');
    } else {
      dom.ageContextNote.classList.add('hidden');
      dom.ageContextNote.textContent = '';
    }

    renderDietPlan(result.category.id);
    highlightReferenceCategory(result.category.id, result.detailedClass.id);

    dom.resultCard.classList.add('is-highlighted');
    window.setTimeout(function () {
      dom.resultCard.classList.remove('is-highlighted');
    }, 900);

    if (dom.resultCard.scrollIntoView) {
      dom.resultCard.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  }

  function formatTimestamp(date) {
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  }

  function renderHistory() {
    var count = state.history.length;
    dom.historyCount.textContent =
      count === 1 ? '1 calculation this session' : count + ' calculations this session';

    dom.clearHistoryBtn.disabled = count === 0;
    dom.historyEmpty.classList.toggle('hidden', count > 0);
    dom.historyList.innerHTML = '';

    for (var i = 0; i < count; i += 1) {
      var entry = state.history[i];
      var li = document.createElement('li');
      li.className = 'history-item';

      var meta = document.createElement('div');
      meta.className = 'history-meta';

      var inputsSpan = document.createElement('span');
      inputsSpan.className = 'history-inputs';
      inputsSpan.textContent = entry.summaryLabel;

      var timeSpan = document.createElement('span');
      timeSpan.className = 'history-time';
      timeSpan.textContent = entry.time;

      meta.appendChild(inputsSpan);
      meta.appendChild(timeSpan);

      var resultWrap = document.createElement('div');
      resultWrap.className = 'history-result';

      var bmiSpan = document.createElement('span');
      bmiSpan.className = 'history-bmi';
      bmiSpan.textContent = entry.bmiFormatted;

      var pill = document.createElement('span');
      pill.className = 'history-pill';
      pill.setAttribute('data-status', entry.categoryId);
      pill.textContent = entry.categoryLabel;

      resultWrap.appendChild(bmiSpan);
      resultWrap.appendChild(pill);

      li.appendChild(meta);
      li.appendChild(resultWrap);
      dom.historyList.appendChild(li);
    }
  }

  function addHistoryEntry(result) {
    var summaryLabel =
      result.unitSystem === 'us'
        ? result.weightLbs.toFixed(1) + ' lbs · ' + result.feet + 'ft ' + result.inches + 'in'
        : result.weightKg.toFixed(1) + ' kg · ' + result.heightCm.toFixed(1) + ' cm';

    var entry = {
      summaryLabel: summaryLabel,
      bmiFormatted: result.bmiFormatted,
      categoryId: result.category.id,
      categoryLabel: result.category.label,
      time: formatTimestamp(new Date())
    };

    state.history.unshift(entry);
    if (state.history.length > MAX_HISTORY_ITEMS) {
      state.history.length = MAX_HISTORY_ITEMS;
    }

    safeStorageSet(window.sessionStorage, HISTORY_STORAGE_KEY, JSON.stringify(state.history));
    renderHistory();
  }

  function loadSessionHistory() {
    var raw = safeStorageGet(window.sessionStorage, HISTORY_STORAGE_KEY);
    if (!raw) {
      renderHistory();
      return;
    }
    try {
      var parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        state.history = parsed;
      }
    } catch (e) {
      state.history = [];
    }
    renderHistory();
  }

  function handleCalculate() {
    var rawAge = readInputValue(dom.ageInput);
    var result;

    if (state.unitSystem === 'us') {
      result = BMI.calculateFullBMI({
        unitSystem: 'us',
        age: rawAge,
        gender: state.gender,
        weightLbs: readInputValue(dom.weightLbsInput),
        feet: readInputValue(dom.heightFtInput),
        inches: readInputValue(dom.heightInInput)
      });

      if (!result.ok) {
        setFieldError(dom.ageGroup, dom.ageError, result.errors.age || '');
        setFieldError(dom.weightUsGroup, dom.weightUsError, result.errors.weight || '');
        setFieldError(dom.heightUsGroup, dom.heightUsError, result.errors.height || '');
        return;
      }
    } else {
      result = BMI.calculateFullBMI({
        unitSystem: 'metric',
        age: rawAge,
        gender: state.gender,
        weightKg: readInputValue(dom.weightInput),
        heightCm: readInputValue(dom.heightInput)
      });

      if (!result.ok) {
        setFieldError(dom.ageGroup, dom.ageError, result.errors.age || '');
        setFieldError(dom.weightGroup, dom.weightError, result.errors.weight || '');
        setFieldError(dom.heightGroup, dom.heightError, result.errors.height || '');
        if (result.errors.weight) {
          dom.weightInput.focus();
        } else if (result.errors.height) {
          dom.heightInput.focus();
        }
        return;
      }
    }

    clearErrors();
    renderResult(result);
    addHistoryEntry(result);
  }

  function handleReset() {
    if (state.animationFrameId) {
      window.cancelAnimationFrame(state.animationFrameId);
      state.animationFrameId = null;
    }
    state.displayedBmi = 0;

    dom.form.reset();
    dom.ageInput.value = '25';
    setGender('male');
    clearErrors();
    dom.resultContent.classList.add('hidden');
    dom.resultEmpty.classList.remove('hidden');
    dom.scaleMarker.style.left = '0%';
    highlightReferenceCategory('', '');

    if (state.unitSystem === 'us') {
      dom.weightLbsInput.focus();
    } else {
      dom.weightInput.focus();
    }
  }

  function runSample(weightKg, heightCm, age, gender) {
    setUnitSystem('metric');
    if (age) {
      dom.ageInput.value = String(age);
    }
    if (gender) {
      setGender(gender);
    }
    dom.weightInput.value = String(weightKg);
    dom.heightInput.value = String(heightCm);
    handleCalculate();
  }

  function switchGuideTab(targetId) {
    for (var i = 0; i < dom.guideTabs.length; i += 1) {
      var tab = dom.guideTabs[i];
      var active = tab.getAttribute('data-guide') === targetId;
      tab.classList.toggle('is-active', active);
      tab.setAttribute('aria-selected', String(active));
    }
    for (var j = 0; j < dom.guidePanels.length; j += 1) {
      var panel = dom.guidePanels[j];
      panel.classList.toggle('hidden', panel.id !== 'panel-' + targetId);
    }
  }

  function bindEvents() {
    dom.themeToggle.addEventListener('click', function () {
      var current = dom.html.getAttribute('data-theme');
      applyTheme(current === 'dark' ? 'light' : 'dark');
    });

    dom.printBtn.addEventListener('click', function () {
      window.print();
    });

    dom.tabMetric.addEventListener('click', function () {
      setUnitSystem('metric');
    });

    dom.tabUs.addEventListener('click', function () {
      setUnitSystem('us');
    });

    for (var i = 0; i < dom.genderPills.length; i += 1) {
      dom.genderPills[i].addEventListener('click', function (event) {
        setGender(event.currentTarget.getAttribute('data-gender'));
      });
    }

    dom.form.addEventListener('submit', function (event) {
      event.preventDefault();
      handleCalculate();
    });

    dom.ageInput.addEventListener('input', function () {
      setFieldError(dom.ageGroup, dom.ageError, '');
    });
    dom.weightInput.addEventListener('input', function () {
      setFieldError(dom.weightGroup, dom.weightError, '');
    });
    dom.heightInput.addEventListener('input', function () {
      setFieldError(dom.heightGroup, dom.heightError, '');
    });
    dom.weightLbsInput.addEventListener('input', function () {
      setFieldError(dom.weightUsGroup, dom.weightUsError, '');
    });
    dom.heightFtInput.addEventListener('input', function () {
      setFieldError(dom.heightUsGroup, dom.heightUsError, '');
    });
    dom.heightInInput.addEventListener('input', function () {
      setFieldError(dom.heightUsGroup, dom.heightUsError, '');
    });

    dom.resetBtn.addEventListener('click', handleReset);

    dom.runSampleBtn.addEventListener('click', function () {
      runSample(68, 175, 25, 'male');
    });

    dom.sampleChips.addEventListener('click', function (event) {
      var btn = event.target.closest('.chip-btn');
      if (!btn) {
        return;
      }
      var w = btn.getAttribute('data-weight');
      var h = btn.getAttribute('data-height');
      var a = btn.getAttribute('data-age');
      var g = btn.getAttribute('data-gender');
      if (w && h) {
        runSample(w, h, a, g);
      }
    });

    for (var j = 0; j < dom.guideTabs.length; j += 1) {
      dom.guideTabs[j].addEventListener('click', function (event) {
        switchGuideTab(event.currentTarget.getAttribute('data-guide'));
      });
    }

    for (var k = 0; k < dom.dietTabs.length; k += 1) {
      dom.dietTabs[k].addEventListener('click', function (event) {
        renderDietPlan(event.currentTarget.getAttribute('data-diet'));
      });
    }

    dom.clearHistoryBtn.addEventListener('click', function () {
      state.history = [];
      safeStorageRemove(window.sessionStorage, HISTORY_STORAGE_KEY);
      renderHistory();
    });
  }

  initTheme();
  loadSessionHistory();
  bindEvents();
})();
