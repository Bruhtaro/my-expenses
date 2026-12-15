
    /* Инициализация Telegram Mini App SDK (безопасно работает и вне Telegram) */
    var tgApp = (window.Telegram && window.Telegram.WebApp) ? window.Telegram.WebApp : null;
    var isInsideTelegram = !!(tgApp && tgApp.initData !== undefined && tgApp.platform && tgApp.platform !== "unknown");

    function initTelegramWebApp() {
      if (!tgApp) return;
      try {
        tgApp.ready();
        tgApp.expand();
        if (isInsideTelegram) {
          document.getElementById("tgModeBadge").style.display = "inline-block";
          if (tgApp.colorScheme === "light" && !safeGet("fin_ui_manual_theme", false)) {
            uiPrefs.theme = "light";
          }
          if (tgApp.setHeaderColor) {
            tgApp.setHeaderColor(uiPrefs.theme === "light" ? "#f1f5f9" : "#0f172a");
          }
          if (tgApp.setBackgroundColor) {
            tgApp.setBackgroundColor(uiPrefs.theme === "light" ? "#f1f5f9" : "#0f172a");
          }
        }
      } catch (e) {}
    }

    function tgHaptic(type) {
      if (!tgApp || !tgApp.HapticFeedback) return;
      try {
        if (type === "success") tgApp.HapticFeedback.notificationOccurred("success");
        else if (type === "light") tgApp.HapticFeedback.impactOccurred("light");
      } catch (e) {}
    }

    var DEFAULT_CATEGORIES = {
      "Еда и кафе": { color: "#38bdf8", words: ["кофе", "еда", "обед", "ужин", "завтрак", "шаурма", "пицца", "суши", "кафе", "ресторан", "бургер", "булка", "вода", "напиток", "чай", "столовая"] },
      "Продукты": { color: "#10b981", words: ["продукты", "пятерочка", "магнит", "перекресток", "лента", "вкусвилл", "ашан", "хлеб", "молоко", "мясо", "овощи", "фрукты", "супермаркет", "магазин"] },
      "Транспорт": { color: "#f59e0b", words: ["такси", "яндекс", "убер", "метро", "автобус", "проезд", "бензин", "заправка", "азс", "парковка", "каршеринг", "электричка", "билет"] },
      "Дом и связь": { color: "#8b5cf6", words: ["интернет", "связь", "телефон", "мтс", "мегафон", "билайн", "теле2", "аренда", "жкх", "свет", "квартира", "ремонт", "хозтовары"] },
      "Здоровье": { color: "#f43f5e", words: ["аптека", "лекарства", "врач", "анализы", "стоматолог", "витамины", "таблетки", "клиника"] },
      "Покупки": { color: "#ec4899", words: ["одежда", "обувь", "озон", "вб", "wildberries", "ozon", "маркет", "техника", "подарок", "косметика"] },
      "Развлечения": { color: "#06b6d4", words: ["кино", "игры", "подписка", "музыка", "бар", "пиво", "кальян", "книги", "концерт"] },
      "Обучение": { color: "#0ea5e9", words: ["обучение", "университет", "курсы", "образование"] },
      "Игры и цифровые покупки": { color: "#a78bfa", words: ["steam", "steambuy", "steamgifts", "igromagaz", "digiseller", "boosty", "игромагаз"] },
      "Подписки и сервисы": { color: "#14b8a6", words: ["подписка", "яндекс плюс", "yandex plus", "уведомления об операциях"] },
      "Комиссии и банковские услуги": { color: "#64748b", words: ["комиссия", "снятие наличных", "банковская услуга"] },
      "Переводы и наличные": { color: "#f59e0b", words: ["переводы через сбп", "снятие наличных"] },
      "Другое — уточнить": { color: "#94a3b8", words: [] },
      "Зарплата и работа": { color: "#10b981", words: ["зарплата", "заработная плата", "аванс", "отпускные", "премия"] },
      "Кэшбэк и бонусы": { color: "#22c55e", words: ["кэшбэк", "кешбэк", "программа лояльности"] },
      "Переводы от других лиц": { color: "#84cc16", words: ["переводы через сбп", "перевод"] },
      "Прочие поступления": { color: "#94a3b8", words: [] },
      "Возвраты": { color: "#38bdf8", words: ["возврат"] },
      "Доходы": { color: "#10b981", words: ["зарплата", "аванс", "премия", "кэшбэк", "кешбэк", "перевод", "подработка", "доход", "возврат"] },
      "Другое": { color: "#94a3b8", words: [] }
    };

    var DEFAULT_TEMPLATES = ["кофе 250", "обед 450", "такси 350", "продукты 1000"];

    var WALLETS = [
      { id: "card", label: "💳 Карта", short: "Карта" },
      { id: "cash", label: "💵 Наличные", short: "Наличные" },
      { id: "savings", label: "🏦 Накопления", short: "Накопления" },
      { id: "vtb_master", label: "🏦 ВТБ мастер-счёт", short: "Мастер-счёт" }
    ];

    var PALETTE = ["#38bdf8", "#10b981", "#f59e0b", "#8b5cf6", "#f43f5e", "#ec4899", "#06b6d4", "#84cc16", "#f97316", "#a855f7"];

    var memoryStorage = {};
    var storageAvailable = true;

    function safeGet(key, fallback) {
      try {
        var val = window.localStorage.getItem(key);
        return val !== null ? JSON.parse(val) : fallback;
      } catch (e) {
        storageAvailable = false;
        return memoryStorage[key] !== undefined ? memoryStorage[key] : fallback;
      }
    }

    function safeSet(key, value) {
      memoryStorage[key] = value;
      try {
        window.localStorage.setItem(key, JSON.stringify(value));
      } catch (e) {
        storageAvailable = false;
      }
    }

    function roundMoney(val) {
      return Math.round((Number(val) + Number.EPSILON) * 100) / 100;
    }

    function escapeHtml(str) {
      return String(str)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");
    }

    function escapeJsAttr(str) {
      return String(str)
        .replace(/\\/g, "\\\\")
        .replace(/'/g, "\\'")
        .replace(/"/g, "&quot;");
    }

    var transactions = safeGet("fin_tx_v1", []);
    var customDict = safeGet("fin_dict_v1", {});
    var userCategories = safeGet("fin_cats_v1", {});
    var categoryOverrides = safeGet("fin_cat_overrides_v1", {});
    var budgets = safeGet("fin_budgets_v1", { monthly: 0, categories: {} });
    var quickTemplates = safeGet("fin_templates_v1", DEFAULT_TEMPLATES.slice());
    var recurringItems = safeGet("fin_recurring_v1", []);
    var savingsGoals = safeGet("fin_goals_v1", []);
    var debts = safeGet("fin_debts_v1", []);
    var walletAdjustments = safeGet("fin_wallet_adj_v1", { card: 0, cash: 0, savings: 0 });
    var uiPrefs = safeGet("fin_ui_v1", { theme: "dark", accent: "#38bdf8", notificationsEnabled: false, notificationTime: "20:30", reduceMotion: false });
    var assistantMode = safeGet("fin_assistant_mode_v1", "balanced");
    if (["gentle","balanced","strict"].indexOf(assistantMode)<0) assistantMode="balanced";
    var familyMembers = safeGet("fin_family_v1", ["Я"]);
    var activeFamilyMember = safeGet("fin_family_active_v1", "Я");
    var mainSection = "finance";
    var navOrder = Array.isArray(uiPrefs.navOrder) ? uiPrefs.navOrder : ["finance","calendar","analytics","settings"];
    var hiddenNav = Array.isArray(uiPrefs.hiddenNav) ? uiPrefs.hiddenNav : [];

    initTelegramWebApp();
    document.addEventListener("DOMContentLoaded", syncAssistantModeControl);

    var pendingQueue = [];
    var expandedGroups = {};
    var entryMode = "expense";
    var activeWallet = "card";
    var editingContext = null;
    var editingTxId = null;
    var pickedColor = PALETTE[0];

    var historySearch = "";
    var historyTypeFilter = "all";
    var historyCatFilter = "all";
    var catDropdownOpen = false;

    var now = new Date();
    var selectedDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    var viewYear = now.getFullYear();
    var viewMonth = now.getMonth();
    var calViewYear = now.getFullYear();
    var calViewMonth = now.getMonth();
    var calendarOpen = false;
    var filterBySelectedDate = false;

    if (!storageAvailable) {
      document.getElementById("storageWarn").style.display = "block";
    }

    var monthNames = ["Январь", "Февраль", "Март", "Апрель", "Май", "Июнь", "Июль", "Август", "Сентябрь", "Октябрь", "Ноябрь", "Декабрь"];
    var monthNamesGen = ["январь", "февраль", "март", "апрель", "май", "июнь", "июль", "август", "сентябрь", "октябрь", "ноябрь", "декабрь"];
    var monthNamesShort = ["янв.", "февр.", "мар.", "апр.", "мая", "июн.", "июл.", "авг.", "сент.", "окт.", "нояб.", "дек."];
    var weekDaysShort = ["Вс", "Пн", "Вт", "Ср", "Чт", "Пт", "Сб"];

    function applyUiPrefs() {
      if (uiPrefs.theme === "light") {
        document.body.classList.add("light-theme");
        document.getElementById("themeToggleBtn").textContent = "☀️";
      } else {
        document.body.classList.remove("light-theme");
        document.getElementById("themeToggleBtn").textContent = "🌙";
      }
      document.body.classList.toggle("no-animations", !!uiPrefs.reduceMotion);
      document.documentElement.style.setProperty("--accent", uiPrefs.accent || "#38bdf8");
      if (isInsideTelegram && tgApp) {
        try {
          if (tgApp.setHeaderColor) tgApp.setHeaderColor(uiPrefs.theme === "light" ? "#f1f5f9" : "#0f172a");
          if (tgApp.setBackgroundColor) tgApp.setBackgroundColor(uiPrefs.theme === "light" ? "#f1f5f9" : "#0f172a");
        } catch (e) {}
      }
      renderAccentPicker();
    }

    function toggleTheme() {
      uiPrefs.theme = uiPrefs.theme === "light" ? "dark" : "light";
      safeSet("fin_ui_manual_theme", true);
      saveAll();
      applyUiPrefs();
      tgHaptic("light");
    }

    function pickAccentColor(c) {
      uiPrefs.accent = c;
      saveAll();
      applyUiPrefs();
    }

    function renderAccentPicker() {
      var row = document.getElementById("accentPickerRow");
      if (!row) return;
      var html = "";
      for (var i = 0; i < PALETTE.length; i++) {
        var c = PALETTE[i];
        var cls = (c === (uiPrefs.accent || "#38bdf8")) ? "color-opt picked" : "color-opt";
        html += '<div class="' + cls + '" style="background:' + c + '" onclick="pickAccentColor(\'' + c + '\')"></div>';
      }
      row.innerHTML = html;
    }

    function getWalletInfo(id) {
      for (var i = 0; i < WALLETS.length; i++) {
        if (WALLETS[i].id === id) return WALLETS[i];
      }
      return WALLETS[0];
    }

    function cycleActiveWallet() {
      var idx = 0;
      for (var i = 0; i < WALLETS.length; i++) {
        if (WALLETS[i].id === activeWallet) {
          idx = (i + 1) % WALLETS.length;
          break;
        }
      }
      activeWallet = WALLETS[idx].id;
      document.getElementById("activeWalletBtn").textContent = WALLETS[idx].label;
      tgHaptic("light");
    }

    function computeWalletBalances() {
      var res = {
        card: roundMoney(walletAdjustments.card || 0),
        cash: roundMoney(walletAdjustments.cash || 0),
        savings: roundMoney(walletAdjustments.savings || 0)
      };
      for (var i = 0; i < transactions.length; i++) {
        var tx = transactions[i];
        var w = tx.wallet || "card";
        if (res[w] === undefined) res[w] = 0;
        if ((tx.type || "expense") === "income") {
          res[w] = roundMoney(res[w] + tx.amount);
        } else {
          res[w] = roundMoney(res[w] - tx.amount);
        }
      }
      return res;
    }

    function setWalletBalance(walletId) {
      var current = computeWalletBalances()[walletId] || 0;
      var raw = prompt("Укажите фактический остаток на счёте «" + getWalletInfo(walletId).short + "» (₽). Текущий: " + formatMoney(current), String(current));
      if (raw === null) return;
      var target = roundMoney(parseFloat(String(raw).replace(/\s/g, "").replace(",", ".")));
      if (!isFinite(target)) { alert("Введите корректную сумму."); return; }
      var txNet = 0;
      for (var i = 0; i < transactions.length; i++) {
        var tx = transactions[i];
        if ((tx.wallet || "card") !== walletId) continue;
        txNet += (tx.type || "expense") === "income" ? Number(tx.amount) : -Number(tx.amount);
      }
      walletAdjustments[walletId] = roundMoney(target - txNet);
      saveAll();
      tgHaptic("success");
    }

    function openTransferModal() {
      document.getElementById("trAmount").value = "";
      document.getElementById("transferModal").classList.add("open");
    }

    function closeTransferModal() {
      document.getElementById("transferModal").classList.remove("open");
    }

    function executeWalletTransfer() {
      var fromW = document.getElementById("trFromWallet").value;
      var toW = document.getElementById("trToWallet").value;
      var amt = roundMoney(parseFloat(document.getElementById("trAmount").value));
      if (fromW === toW || isNaN(amt) || amt <= 0) return;

      walletAdjustments[fromW] = roundMoney((walletAdjustments[fromW] || 0) - amt);
      walletAdjustments[toW] = roundMoney((walletAdjustments[toW] || 0) + amt);
      saveAll();
      closeTransferModal();
      tgHaptic("success");
    }

    function getAllCategories() {
      var res = {};
      var defKeys = Object.keys(DEFAULT_CATEGORIES);
      for (var i = 0; i < defKeys.length; i++) {
        var k = defKeys[i];
        var ov = categoryOverrides[k];
        res[k] = {
          color: (ov && ov.color) || DEFAULT_CATEGORIES[k].color,
          words: (ov && Array.isArray(ov.words)) ? ov.words : DEFAULT_CATEGORIES[k].words,
          isCustom: false
        };
      }
      var usrKeys = Object.keys(userCategories);
      for (var j = 0; j < usrKeys.length; j++) {
        var uk = usrKeys[j];
        res[uk] = {
          color: userCategories[uk].color || "#38bdf8",
          words: userCategories[uk].words || [],
          isCustom: true
        };
      }
      return res;
    }

    function isSameDay(d1, d2) {
      return d1.getFullYear() === d2.getFullYear() &&
             d1.getMonth() === d2.getMonth() &&
             d1.getDate() === d2.getDate();
    }

    function getDayKey(d) {
      return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
    }

    function formatShortDateWithWeekday(d) {
      return d.getDate() + " " + monthNamesShort[d.getMonth()] + " (" + weekDaysShort[d.getDay()] + ")";
    }

    function setEntryMode(mode) {
      entryMode = mode;
      var expBtn = document.getElementById("modeExpBtn");
      var incBtn = document.getElementById("modeIncBtn");
      var box = document.getElementById("inputBox");
      var inp = document.getElementById("quickInput");

      if (mode === "income") {
        expBtn.classList.remove("active-exp");
        incBtn.classList.add("active-inc");
        box.classList.add("income-mode");
        inp.placeholder = "зарплата 85000, кэшбэк 450.50";
      } else {
        incBtn.classList.remove("active-inc");
        expBtn.classList.add("active-exp");
        box.classList.remove("income-mode");
        inp.placeholder = "кофе 350.50, +аванс 25000";
      }
      tgHaptic("light");
    }

    function updateDateUI() {
      var today = new Date();
      var isToday = isSameDay(selectedDate, today);
      var btn = document.getElementById("dateToggleBtn");
      var resetBtn = document.getElementById("resetTodayBtn");
      var inputBox = document.getElementById("inputBox");
      var hint = document.getElementById("inputHint");

      if (isToday) {
        document.getElementById("selectedDateLabel").textContent = "Сегодня, " + formatShortDateWithWeekday(selectedDate);
        btn.classList.remove("custom");
        resetBtn.style.display = "none";
        inputBox.classList.remove("custom-date-active");
        hint.textContent = "Доход можно ввести через знак + (например: +зарплата 80000) или переключателем выше";
      } else {
        document.getElementById("selectedDateLabel").textContent = formatShortDateWithWeekday(selectedDate);
        btn.classList.add("custom");
        resetBtn.style.display = "inline-block";
        inputBox.classList.add("custom-date-active");
        hint.textContent = "Операции запишутся на дату: " + formatShortDateWithWeekday(selectedDate);
      }

      var filterBtn = document.getElementById("calFilterBtn");
      if (filterBySelectedDate) {
        filterBtn.classList.add("active");
        filterBtn.textContent = "Фильтр включён (" + formatShortDateWithWeekday(selectedDate) + ")";
      } else {
        filterBtn.classList.remove("active");
        filterBtn.textContent = "Показать операции только за этот день";
      }
    }

    function toggleCalendar() {
      calendarOpen = !calendarOpen;
      document.getElementById("calendarDrawer").style.display = calendarOpen ? "block" : "none";
      if (calendarOpen) {
        calViewYear = selectedDate.getFullYear();
        calViewMonth = selectedDate.getMonth();
        renderCalendar();
      }
    }

    function changeCalMonth(delta) {
      calViewMonth += delta;
      if (calViewMonth < 0) {
        calViewMonth = 11;
        calViewYear--;
      } else if (calViewMonth > 11) {
        calViewMonth = 0;
        calViewYear++;
      }
      renderCalendar();
      if (viewYear !== calViewYear || viewMonth !== calViewMonth) {
        viewYear = calViewYear;
        viewMonth = calViewMonth;
        render();
        triggerMonthTransition();
      }
    }

    function selectCalendarDay(year, month, day) {
      var prevY = viewYear, prevM = viewMonth;
      selectedDate = new Date(year, month, day);
      viewYear = year;
      viewMonth = month;
      updateDateUI();
      renderCalendar();
      render();
      if (prevY !== year || prevM !== month) {
        triggerMonthTransition();
      }
    }

    function resetToToday() {
      var today = new Date();
      var prevY = viewYear, prevM = viewMonth;
      selectedDate = new Date(today.getFullYear(), today.getMonth(), today.getDate());
      viewYear = today.getFullYear();
      viewMonth = today.getMonth();
      calViewYear = today.getFullYear();
      calViewMonth = today.getMonth();
      filterBySelectedDate = false;
      updateDateUI();
      if (calendarOpen) renderCalendar();
      render();
      if (prevY !== viewYear || prevM !== viewMonth) {
        triggerMonthTransition();
      }
    }

    function toggleDateFilter() {
      filterBySelectedDate = !filterBySelectedDate;
      updateDateUI();
      render();
    }

    function clearDateFilter() {
      filterBySelectedDate = false;
      updateDateUI();
      render();
    }

    function renderCalendar() {
      document.getElementById("calMonthTitle").textContent = monthNames[calViewMonth] + " " + calViewYear;
      var grid = document.getElementById("calGrid");
      var firstDay = new Date(calViewYear, calViewMonth, 1).getDay();
      var offset = (firstDay + 6) % 7;
      var daysInMonth = new Date(calViewYear, calViewMonth + 1, 0).getDate();
      var today = new Date();

      var daysWithTx = {};
      for (var i = 0; i < transactions.length; i++) {
        var td = new Date(transactions[i].date);
        daysWithTx[getDayKey(td)] = true;
      }

      var html = "";
      for (var e = 0; e < offset; e++) {
        html += '<div class="cal-day empty-day"></div>';
      }

      for (var d = 1; d <= daysInMonth; d++) {
        var cellDate = new Date(calViewYear, calViewMonth, d);
        var cls = "cal-day";
        if (isSameDay(cellDate, today)) cls += " today";
        if (isSameDay(cellDate, selectedDate)) cls += " selected";
        var hasTx = daysWithTx[getDayKey(cellDate)];
        html += '<div class="' + cls + '" onclick="selectCalendarDay(' + calViewYear + ',' + calViewMonth + ',' + d + ')">' +
                  '<span>' + d + '</span>' +
                  (hasTx ? '<span class="cal-dot"></span>' : '') +
                '</div>';
      }
      grid.innerHTML = html;
      grid.classList.remove("cal-grid-anim");
      void grid.offsetWidth;
      grid.classList.add("cal-grid-anim");
    }

    function saveAll() {
      safeSet("fin_tx_v1", transactions);
      safeSet("fin_dict_v1", customDict);
      safeSet("fin_cats_v1", userCategories);
      safeSet("fin_cat_overrides_v1", categoryOverrides);
      safeSet("fin_budgets_v1", budgets);
      safeSet("fin_templates_v1", quickTemplates);
      safeSet("fin_recurring_v1", recurringItems);
      safeSet("fin_goals_v1", savingsGoals);
      safeSet("fin_debts_v1", debts);
      safeSet("fin_wallet_adj_v1", walletAdjustments);
      safeSet("fin_ui_v1", uiPrefs);
      safeSet("fin_assistant_mode_v1", assistantMode);
      safeSet("fin_family_v1", familyMembers);
      safeSet("fin_family_active_v1", activeFamilyMember);
      if (calendarOpen) renderCalendar();
      renderQuickTemplates();
      render();
      if (mainSection === "calendar") renderCalendarPage();
    }

    function detectCategory(title, type) {
      var lower = title.toLowerCase().trim();
      if (customDict[lower]) return customDict[lower];
      if (type === "income") return "Доходы";

      var allCats = getAllCategories();
      var cats = Object.keys(allCats);
      for (var i = 0; i < cats.length; i++) {
        var cat = cats[i];
        if (cat === "Доходы") continue;
        var words = allCats[cat].words || [];
        for (var j = 0; j < words.length; j++) {
          if (words[j] && lower.indexOf(words[j].toLowerCase()) !== -1) return cat;
        }
      }
      return null;
    }

    function parseInput(raw) {
      var normalized = raw.replace(/(\d),(\d)/g, "$1.$2");
      var parts = normalized.split(/[,;\n]+/);
      var parsed = [];

      for (var i = 0; i < parts.length; i++) {
        var part = parts[i].trim();
        if (!part) continue;

        var itemType = entryMode;
        if (part.charAt(0) === "+") {
          itemType = "income";
          part = part.slice(1).trim();
        } else if (part.charAt(0) === "-" || part.charAt(0) === "−") {
          itemType = "expense";
          part = part.slice(1).trim();
        }

        var match = part.match(/^(.+?)\s+(\d+(?:\.\d+)?)\s*(?:р|руб|₽)?$/i) ||
                    part.match(/^(\d+(?:\.\d+)?)\s*(?:р|руб|₽)?\s+(.+)$/i);

        if (match) {
          var name, amount;
          var firstNum = parseFloat(match[1]);
          if (isNaN(firstNum)) {
            name = match[1].trim();
            amount = roundMoney(parseFloat(match[2]));
          } else {
            amount = roundMoney(firstNum);
            name = match[2].trim();
          }
          if (name && amount > 0) {
            parsed.push({ name: name, amount: amount, type: itemType });
          }
        }
      }
      return parsed;
    }

    function processQueue() {
      var learnBox = document.getElementById("learnBox");
      if (pendingQueue.length === 0) {
        learnBox.style.display = "none";
        return;
      }
      var item = pendingQueue[0];
      document.getElementById("learnTitle").textContent = "Куда отнести «" + item.name + "» (" + formatMoney(item.amount) + ")?";
      var chips = document.getElementById("learnChips");
      chips.innerHTML = "";
      var allCats = getAllCategories();
      var cats = Object.keys(allCats);

      for (var i = 0; i < cats.length; i++) {
        (function(cat) {
          var btn = document.createElement("div");
          btn.className = "chip";
          btn.innerHTML = '<span class="dot-swatch" style="background:' + (allCats[cat].color || "#38bdf8") + '"></span>' + escapeHtml(cat);
          btn.onclick = function() {
            customDict[item.name.toLowerCase().trim()] = cat;
            addTransaction(item.name, item.amount, cat, item.type, activeWallet);
            pendingQueue.shift();
            saveAll();
            processQueue();
            tgHaptic("success");
          };
          chips.appendChild(btn);
        })(cats[i]);
      }

      var newBtn = document.createElement("div");
      newBtn.className = "chip new-cat-chip";
      newBtn.textContent = "+ Своя категория";
      newBtn.onclick = function() {
        openCatModal({ mode: "queue" });
      };
      chips.appendChild(newBtn);

      learnBox.style.display = "block";
    }

    function addTransaction(name, amount, category, type, walletId) {
      var currentNow = new Date();
      var txDate = new Date(
        selectedDate.getFullYear(),
        selectedDate.getMonth(),
        selectedDate.getDate(),
        currentNow.getHours(),
        currentNow.getMinutes(),
        currentNow.getSeconds()
      );
      transactions.unshift({
        id: String(Date.now()) + "_" + Math.floor(Math.random() * 10000),
        name: name,
        amount: roundMoney(amount),
        category: category,
        type: type || "expense",
        wallet: walletId || activeWallet || "card",
        householdMember: activeFamilyMember || "Я",
        notes: "",
        date: txDate.toISOString()
      });
      transactions.sort(function(a, b) {
        return new Date(b.date) - new Date(a.date);
      });
      viewYear = selectedDate.getFullYear();
      viewMonth = selectedDate.getMonth();
    }

    function processRawText(rawText) {
      var items = parseInput(rawText);
      if (items.length === 0) return false;

      var addedDirect = false;
      for (var i = 0; i < items.length; i++) {
        var cat = detectCategory(items[i].name, items[i].type);
        if (cat) {
          addTransaction(items[i].name, items[i].amount, cat, items[i].type, activeWallet);
          addedDirect = true;
        } else {
          pendingQueue.push(items[i]);
        }
      }
      saveAll();
      processQueue();
      if (addedDirect) tgHaptic("success");
      return true;
    }

    function handleAdd() {
      var input = document.getElementById("quickInput");
      if (processRawText(input.value)) {
        input.value = "";
      }
    }

    document.getElementById("quickInput").addEventListener("keydown", function(e) {
      if (e.key === "Enter") {
        e.preventDefault();
        handleAdd();
      }
    });

    /* Быстрые шаблоны */
    function renderQuickTemplates() {
      var row = document.getElementById("quickTemplatesRow");
      var html = "";
      for (var i = 0; i < quickTemplates.length; i++) {
        var tpl = quickTemplates[i];
        html += '<div class="tpl-chip" onclick="useQuickTemplate(\'' + escapeJsAttr(tpl) + '\')">⚡ ' + escapeHtml(tpl) + '</div>';
      }
      html += '<div class="tpl-chip tpl-add" onclick="openTplModal()">⚙ Шаблоны</div>';
      row.innerHTML = html;
    }

    function useQuickTemplate(tpl) {
      processRawText(tpl);
    }

    function openTplModal() {
      renderTplManageChips();
      document.getElementById("tplModal").classList.add("open");
    }

    function closeTplModal() {
      document.getElementById("tplModal").classList.remove("open");
    }

    function renderTplManageChips() {
      var wrap = document.getElementById("tplManageChips");
      wrap.innerHTML = "";
      for (var i = 0; i < quickTemplates.length; i++) {
        (function(idx) {
          var chip = document.createElement("div");
          chip.className = "chip";
          chip.innerHTML = escapeHtml(quickTemplates[idx]) + ' <span style="color:var(--danger);font-weight:700;">✕</span>';
          chip.onclick = function() {
            quickTemplates.splice(idx, 1);
            saveAll();
            renderTplManageChips();
          };
          wrap.appendChild(chip);
        })(i);
      }
    }

    function addQuickTemplate() {
      var inp = document.getElementById("newTplText");
      var val = inp.value.trim();
      if (!val) return;
      if (parseInput(val).length === 0) {
        alert("Укажите название и сумму, например: кофе 250");
        return;
      }
      quickTemplates.push(val);
      inp.value = "";
      saveAll();
      renderTplManageChips();
    }

    /* Регулярные платежи и копилки (Планы) */
    function addRecurringItem() {
      var name = document.getElementById("recNameInput").value.trim();
      var amt = roundMoney(parseFloat(document.getElementById("recAmountInput").value));
      var type = document.getElementById("recTypeSelect").value;
      var dueDay = Math.max(1, Math.min(31, parseInt(document.getElementById("recDayInput").value, 10) || 1));
      if (!name || isNaN(amt) || amt <= 0) return;

      recurringItems.push({
        id: String(Date.now()), name: name, amount: amt, type: type,
        dueDay: dueDay, frequency: "monthly",
        isSubscription: !!(document.getElementById("recIsSubscription") && document.getElementById("recIsSubscription").checked)
      });
      document.getElementById("recNameInput").value = "";
      document.getElementById("recAmountInput").value = "";
      document.getElementById("recDayInput").value = "1";
      saveAll();
    }

    function applyRecurringItem(id) {
      for (var i = 0; i < recurringItems.length; i++) {
        var r = recurringItems[i];
        if (String(r.id) === String(id)) {
          var prefix = r.type === "income" ? "+" : "";
          processRawText(prefix + r.name + " " + r.amount);
          break;
        }
      }
    }

    function deleteRecurringItem(id) {
      recurringItems = recurringItems.filter(function(r) { return String(r.id) !== String(id); });
      saveAll();
    }

    function addDebt() {
      var name = document.getElementById("debtNameInput").value.trim();
      var amount = roundMoney(parseFloat(document.getElementById("debtAmountInput").value));
      var direction = document.getElementById("debtDirectionSelect").value;
      if (!name || !isFinite(amount) || amount <= 0) { alert("Укажите описание и сумму долга больше нуля."); return; }
      debts.push({ id: String(Date.now()), name: name, direction: direction, amount: amount, remaining: amount, createdAt: new Date().toISOString() });
      document.getElementById("debtNameInput").value = "";
      document.getElementById("debtAmountInput").value = "";
      saveAll();
    }

    function repayDebt(id) {
      var debt = debts.find(function(d) { return String(d.id) === String(id); });
      if (!debt || debt.remaining <= 0) return;
      var raw = prompt("Сумма погашения (остаток " + formatMoney(debt.remaining) + ")", String(debt.remaining));
      if (raw === null) return;
      var amount = roundMoney(parseFloat(String(raw).replace(/\s/g, "").replace(",", ".")));
      if (!isFinite(amount) || amount <= 0 || amount > debt.remaining) { alert("Сумма должна быть больше нуля и не превышать остаток долга."); return; }
      debt.remaining = roundMoney(debt.remaining - amount);
      var isReceivable = debt.direction === "owed_to_me";
      addTransaction((isReceivable ? "Возврат долга: " : "Погашение долга: ") + debt.name, amount, isReceivable ? "Доходы" : "Другое", isReceivable ? "income" : "expense", activeWallet);
      saveAll();
      tgHaptic("success");
    }

    function deleteDebt(id) {
      if (!confirm("Удалить запись о долге? Уже внесённые операции останутся в истории.")) return;
      debts = debts.filter(function(d) { return String(d.id) !== String(id); });
      saveAll();
    }

    function addSavingsGoal() {
      var name = document.getElementById("goalNameInput").value.trim();
      var target = roundMoney(parseFloat(document.getElementById("goalTargetInput").value));
      if (!name || isNaN(target) || target <= 0) return;

      savingsGoals.push({
        id: String(Date.now()),
        name: name,
        target: target,
        saved: 0
      });
      document.getElementById("goalNameInput").value = "";
      document.getElementById("goalTargetInput").value = "";
      saveAll();
    }

    function topUpGoal(id) {
      var raw = prompt("Сколько добавить в копилку (₽)?");
      if (!raw) return;
      var val = roundMoney(parseFloat(raw.replace(",", ".")));
      if (isNaN(val) || val <= 0) return;

      for (var i = 0; i < savingsGoals.length; i++) {
        if (String(savingsGoals[i].id) === String(id)) {
          savingsGoals[i].saved = roundMoney(savingsGoals[i].saved + val);
          break;
        }
      }
      saveAll();
      tgHaptic("success");
    }

    function deleteSavingsGoal(id) {
      savingsGoals = savingsGoals.filter(function(g) { return String(g.id) !== String(id); });
      saveAll();
    }

    /* Редактирование операции */
    function openTxEditModal(id) {
      var tx = null;
      for (var i = 0; i < transactions.length; i++) {
        if (String(transactions[i].id) === String(id)) {
          tx = transactions[i];
          break;
        }
      }
      if (!tx) return;
      editingTxId = tx.id;

      document.getElementById("editTxType").value = tx.type || "expense";
      document.getElementById("editTxWallet").value = tx.wallet || "card";
      document.getElementById("editTxName").value = tx.name;
      document.getElementById("editTxAmount").value = tx.amount;
      document.getElementById("editTxNotes").value = tx.notes || "";
      document.getElementById("editTxDate").value = getDayKey(new Date(tx.date));

      var sel = document.getElementById("editTxCategory");
      sel.innerHTML = "";
      var allCats = getAllCategories();
      var keys = Object.keys(allCats);
      for (var k = 0; k < keys.length; k++) {
        var opt = document.createElement("option");
        opt.value = keys[k];
        opt.textContent = keys[k];
        if (keys[k] === tx.category) opt.selected = true;
        sel.appendChild(opt);
      }

      document.getElementById("txEditModal").classList.add("open");
    }

    function closeTxEditModal() {
      document.getElementById("txEditModal").classList.remove("open");
      editingTxId = null;
    }

    function saveEditedTx() {
      if (!editingTxId) return;
      var newType = document.getElementById("editTxType").value;
      var newWallet = document.getElementById("editTxWallet").value;
      var newName = document.getElementById("editTxName").value.trim();
      var newAmount = roundMoney(parseFloat(document.getElementById("editTxAmount").value));
      var newDateStr = document.getElementById("editTxDate").value;
      var newCat = document.getElementById("editTxCategory").value;
      var newNotes = document.getElementById("editTxNotes").value.trim();

      if (!newName || isNaN(newAmount) || newAmount <= 0 || !newDateStr) return;

      for (var i = 0; i < transactions.length; i++) {
        if (String(transactions[i].id) === String(editingTxId)) {
          var oldD = new Date(transactions[i].date);
          var parts = newDateStr.split("-");
          var updatedDate = new Date(
            parseInt(parts[0], 10),
            parseInt(parts[1], 10) - 1,
            parseInt(parts[2], 10),
            oldD.getHours(),
            oldD.getMinutes(),
            oldD.getSeconds()
          );
          transactions[i].type = newType;
          transactions[i].wallet = newWallet;
          transactions[i].name = newName;
          transactions[i].amount = newAmount;
          transactions[i].category = newCat;
          transactions[i].notes = newNotes;
          transactions[i].date = updatedDate.toISOString();
          customDict[newName.toLowerCase().trim()] = newCat;
          break;
        }
      }

      transactions.sort(function(a, b) {
        return new Date(b.date) - new Date(a.date);
      });
      saveAll();
      closeTxEditModal();
      tgHaptic("success");
    }

    /* Категории, ключевые слова и лимиты */
    function openCatModal(ctx) {
      editingContext = ctx;
      var modal = document.getElementById("catModal");
      var titleEl = document.getElementById("catModalTitle");
      var manageSec = document.getElementById("manageCatsSection");

      if (ctx.mode === "tx") {
        titleEl.textContent = "Категория для «" + ctx.name + "»";
        manageSec.style.display = "none";
      } else if (ctx.mode === "queue" && pendingQueue.length > 0) {
        titleEl.textContent = "Категория для «" + pendingQueue[0].name + "»";
        manageSec.style.display = "none";
      } else {
        titleEl.textContent = "Управление категориями и лимитами";
        manageSec.style.display = "flex";
        renderManageCategories();
      }
      renderCatModalChips();
      renderColorPicker();
      modal.classList.add("open");
    }

    function closeCatModal() {
      document.getElementById("catModal").classList.remove("open");
      editingContext = null;
    }

    function renderCatModalChips() {
      var wrap = document.getElementById("catModalChips");
      wrap.innerHTML = "";
      var allCats = getAllCategories();
      var cats = Object.keys(allCats);

      for (var i = 0; i < cats.length; i++) {
        (function(cat) {
          var chip = document.createElement("div");
          chip.className = "chip";
          chip.innerHTML = '<span class="dot-swatch" style="background:' + (allCats[cat].color || "#38bdf8") + '"></span>' + escapeHtml(cat);
          chip.onclick = function() {
            applyCategoryChoice(cat);
          };
          wrap.appendChild(chip);
        })(cats[i]);
      }
    }

    function renderManageCategories() {
      var list = document.getElementById("manageCatList");
      var allCats = getAllCategories();
      var cats = Object.keys(allCats);
      var html = "";

      for (var i = 0; i < cats.length; i++) {
        var cat = cats[i];
        if (cat === "Доходы") continue;
        var info = allCats[cat];
        var wordsStr = (info.words || []).join(", ");
        var catLim = (budgets.categories && budgets.categories[cat]) || "";
        var safeCat = escapeJsAttr(cat);

        html +=
          '<div class="manage-cat-row">' +
            '<div class="manage-cat-top">' +
              '<span class="cat-name-wrap">' +
                '<span class="dot-swatch" style="background:' + info.color + '"></span>' +
                '<strong style="font-size:13px;">' + escapeHtml(cat) + '</strong>' +
              '</span>' +
              (info.isCustom
                ? '<button type="button" class="del-btn" title="Удалить категорию" onclick="deleteCustomCategory(\'' + safeCat + '\')">🗑</button>'
                : '<span style="font-size:11px;color:var(--muted);">базовая</span>') +
            '</div>' +
            '<div class="manage-cat-inputs">' +
              '<input type="text" value="' + escapeHtml(wordsStr) + '" placeholder="Ключевые слова..." onchange="updateCatWords(\'' + safeCat + '\', this.value)" />' +
              '<input type="number" value="' + catLim + '" placeholder="Лимит ₽" min="0" step="100" onchange="updateCatLimit(\'' + safeCat + '\', this.value)" />' +
            '</div>' +
          '</div>';
      }
      list.innerHTML = html;
    }

    function updateCatWords(catName, rawWords) {
      var wordsArr = rawWords.split(",").map(function(w) { return w.trim().toLowerCase(); }).filter(Boolean);
      if (userCategories[catName]) {
        userCategories[catName].words = wordsArr;
      } else {
        if (!categoryOverrides[catName]) categoryOverrides[catName] = {};
        categoryOverrides[catName].words = wordsArr;
      }
      saveAll();
    }

    function updateCatLimit(catName, val) {
      var num = roundMoney(parseFloat(val));
      if (!budgets.categories) budgets.categories = {};
      if (!isNaN(num) && num > 0) {
        budgets.categories[catName] = num;
      } else {
        delete budgets.categories[catName];
      }
      saveAll();
    }

    function deleteCustomCategory(catName) {
      if (!userCategories[catName]) return;
      delete userCategories[catName];
      if (budgets.categories && budgets.categories[catName]) {
        delete budgets.categories[catName];
      }
      for (var i = 0; i < transactions.length; i++) {
        if (transactions[i].category === catName) {
          transactions[i].category = "Другое";
        }
      }
      var dictKeys = Object.keys(customDict);
      for (var d = 0; d < dictKeys.length; d++) {
        if (customDict[dictKeys[d]] === catName) {
          delete customDict[dictKeys[d]];
        }
      }
      saveAll();
      renderCatModalChips();
      renderManageCategories();
    }

    function renderColorPicker() {
      var row = document.getElementById("colorPickerRow");
      var html = "";
      for (var i = 0; i < PALETTE.length; i++) {
        var c = PALETTE[i];
        var pickedCls = (c === pickedColor) ? "color-opt picked" : "color-opt";
        html += '<div class="' + pickedCls + '" style="background:' + c + '" onclick="pickCatColor(\'' + c + '\')"></div>';
      }
      row.innerHTML = html;
    }

    function pickCatColor(c) {
      pickedColor = c;
      renderColorPicker();
    }

    function createCustomCategory() {
      var inp = document.getElementById("newCatNameInput");
      var wordsInp = document.getElementById("newCatWordsInput");
      var name = inp.value.trim();
      if (!name) return;
      var wordsArr = wordsInp.value.split(",").map(function(w) { return w.trim().toLowerCase(); }).filter(Boolean);
      userCategories[name] = { color: pickedColor, words: wordsArr };
      inp.value = "";
      wordsInp.value = "";
      saveAll();
      renderCatModalChips();
      if (document.getElementById("manageCatsSection").style.display !== "none") {
        renderManageCategories();
      }
      if (editingContext && (editingContext.mode === "tx" || editingContext.mode === "queue")) {
        applyCategoryChoice(name);
      }
    }

    function applyCategoryChoice(newCat) {
      if (!editingContext) return;
      if (editingContext.mode === "tx") {
        var normTarget = editingContext.name.toLowerCase().trim();
        customDict[normTarget] = newCat;
        for (var i = 0; i < transactions.length; i++) {
          if (transactions[i].name.toLowerCase().trim() === normTarget) {
            transactions[i].category = newCat;
          }
        }
        saveAll();
        closeCatModal();
      } else if (editingContext.mode === "queue" && pendingQueue.length > 0) {
        var item = pendingQueue[0];
        customDict[item.name.toLowerCase().trim()] = newCat;
        addTransaction(item.name, item.amount, newCat, item.type, activeWallet);
        pendingQueue.shift();
        saveAll();
        closeCatModal();
        processQueue();
      }
      tgHaptic("success");
    }

    function saveMonthlyLimit() {
      var val = roundMoney(parseFloat(document.getElementById("monthlyLimitInput").value));
      budgets.monthly = (!isNaN(val) && val > 0) ? val : 0;
      saveAll();
      alert(budgets.monthly > 0 ? "Лимит на месяц сохранён: " + formatMoney(budgets.monthly) : "Месячный лимит отключён");
    }

    function deleteTx(id) {
      transactions = transactions.filter(function(t) {
        return String(t.id) !== String(id);
      });
      saveAll();
      tgHaptic("light");
    }

    function toggleGroup(groupKey) {
      expandedGroups[groupKey] = !expandedGroups[groupKey];
      render();
    }

    function formatMoney(num) {
      var rounded = roundMoney(num);
      var hasCents = Math.abs(rounded % 1) > 0.001;
      return rounded.toLocaleString("ru-RU", {
        minimumFractionDigits: hasCents ? 2 : 0,
        maximumFractionDigits: 2
      }) + " ₽";
    }

    function formatTime(dateObj) {
      var h = String(dateObj.getHours()).padStart(2, "0");
      var m = String(dateObj.getMinutes()).padStart(2, "0");
      return h + ":" + m;
    }

    function triggerMonthTransition() {
      var targets = [
        document.querySelector(".summary-card"),
        document.getElementById("tab-history"),
        document.getElementById("tab-stats"),
        document.getElementById("tab-months")
      ];
      for (var i = 0; i < targets.length; i++) {
        var el = targets[i];
        if (!el) continue;
        el.classList.remove("month-animating");
        void el.offsetWidth;
        el.classList.add("month-animating");
      }
    }

    function selectViewMonth(y, m) {
      viewYear = y;
      viewMonth = m;
      filterBySelectedDate = false;
      updateDateUI();
      render();
      switchTab("stats");
      triggerMonthTransition();
    }

    /* Кастомный выпадающий список категорий в Истории */
    function toggleCatDropdown(e) {
      if (e) e.stopPropagation();
      catDropdownOpen = !catDropdownOpen;
      var dd = document.getElementById("historyCatDropdown");
      if (dd) {
        if (catDropdownOpen) dd.classList.add("open");
        else dd.classList.remove("open");
      }
    }

    function selectHistoryCatFilter(cat) {
      historyCatFilter = cat;
      catDropdownOpen = false;
      render();
    }

    document.addEventListener("click", function(e) {
      if (!catDropdownOpen) return;
      var dd = document.getElementById("historyCatDropdown");
      if (dd && !dd.contains(e.target)) {
        catDropdownOpen = false;
        dd.classList.remove("open");
      }
    });

    function setHistorySearch(val) {
      historySearch = val;
      renderHistoryListOnly();
    }

    function setHistoryTypeFilter(type) {
      historyTypeFilter = type;
      render();
    }

    function getFilteredHistoryTxs() {
      var res = [];
      var q = historySearch.toLowerCase().trim();

      for (var v = 0; v < transactions.length; v++) {
        var tx = transactions[v];
        var tdCheck = new Date(tx.date);

        if (filterBySelectedDate) {
          if (!isSameDay(tdCheck, selectedDate)) continue;
        } else {
          if (tdCheck.getMonth() !== viewMonth || tdCheck.getFullYear() !== viewYear) continue;
        }

        var tType = tx.type || "expense";
        if (historyTypeFilter !== "all" && tType !== historyTypeFilter) continue;
        if (historyCatFilter !== "all" && tx.category !== historyCatFilter) continue;
        var searchable = (tx.name || "") + " " + (tx.category || "") + " " + (tx.notes || "");
        if (q && searchable.toLowerCase().indexOf(q) === -1) continue;

        res.push(tx);
      }
      return res;
    }

    function renderHistoryListOnly() {
      var listWrap = document.getElementById("historyListWrap");
      if (!listWrap) return;

      var allCats = getAllCategories();
      var visibleTxs = getFilteredHistoryTxs();

      if (visibleTxs.length === 0) {
        listWrap.innerHTML = (historySearch || historyTypeFilter !== "all" || historyCatFilter !== "all")
          ? '<div class="empty">По выбранным фильтрам ничего не найдено.</div>'
          : (filterBySelectedDate
              ? '<div class="empty">За выбранную дату операций нет.</div>'
              : '<div class="empty">В этом месяце пока нет записей. Внесите первую операцию выше!</div>');
        return;
      }

      var groups = [];
      var groupMap = {};

      for (var j = 0; j < visibleTxs.length; j++) {
        var t = visibleTxs[j];
        var tType = t.type || "expense";
        var td = new Date(t.date);
        var dayKey = getDayKey(td);
        var normName = t.name.toLowerCase().trim();
        var gKey = dayKey + "|" + normName + "|" + t.category + "|" + tType;

        if (!groupMap[gKey]) {
          groupMap[gKey] = {
            key: gKey,
            name: t.name,
            category: t.category,
            type: tType,
            dateObj: td,
            total: 0,
            items: []
          };
          groups.push(groupMap[gKey]);
        }
        groupMap[gKey].total = roundMoney(groupMap[gKey].total + t.amount);
        groupMap[gKey].items.push(t);
      }

      var histHtml = "";
      var limit = Math.min(groups.length, 80);

      for (var g = 0; g < limit; g++) {
        var grp = groups[g];
        var dateStr = formatShortDateWithWeekday(grp.dateObj);
        var catColor = (allCats[grp.category] && allCats[grp.category].color) || "#94a3b8";
        var safeNameJs = escapeJsAttr(grp.name);
        var catBadgeHtml =
          '<span class="cat-pill-edit" onclick="event.stopPropagation(); openCatModal({mode:\'tx\', name:\'' + safeNameJs + '\'})">' +
            '<span class="dot-swatch" style="background:' + catColor + '"></span>' +
            escapeHtml(grp.category) + ' ✎' +
          '</span>';
        var amtPrefix = grp.type === "income" ? "+" : "";
        var amtCls = grp.type === "income" ? "tx-amount inc" : "tx-amount";

        if (grp.items.length === 1) {
          var single = grp.items[0];
          var timeStr = formatTime(new Date(single.date));
          var wInfo = getWalletInfo(single.wallet || "card");
          histHtml +=
            '<div class="tx-item">' +
              '<div class="tx-main">' +
                '<div class="tx-left">' +
                  '<div class="tx-title-row">' +
                    '<span class="tx-name">' + escapeHtml(single.name) + '</span>' +
                    '<span class="wallet-tag">' + wInfo.short + '</span>' +
                  '</div>' +
                  '<div class="tx-meta">' + catBadgeHtml + '<span>• ' + dateStr + ' в ' + timeStr + '</span></div>' +
                  (single.notes ? '<div class="tx-note">📝 ' + escapeHtml(single.notes) + '</div>' : '') +
                '</div>' +
                '<div class="tx-right">' +
                  '<span class="' + amtCls + '">' + amtPrefix + formatMoney(single.amount) + '</span>' +
                  '<button type="button" class="icon-btn" title="Редактировать" onclick="openTxEditModal(\'' + escapeJsAttr(single.id) + '\')">✎</button>' +
                  '<button type="button" class="del-btn" title="Удалить" onclick="deleteTx(\'' + escapeJsAttr(single.id) + '\')">✕</button>' +
                '</div>' +
              '</div>' +
            '</div>';
        } else {
          var isOpen = !!expandedGroups[grp.key];
          var arrow = isOpen ? "▲" : "▼";
          var subHtml = "";

          for (var s = 0; s < grp.items.length; s++) {
            var sub = grp.items[s];
            var subTime = formatTime(new Date(sub.date));
            var subW = getWalletInfo(sub.wallet || "card");
            subHtml +=
              '<div class="tx-subitem">' +
                '<span class="tx-subtime">в ' + subTime + ' • ' + subW.short + '</span>' +
                '<div class="tx-subright">' +
                  '<span>' + amtPrefix + formatMoney(sub.amount) + '</span>' +
                  '<button type="button" class="icon-btn" title="Редактировать" onclick="openTxEditModal(\'' + escapeJsAttr(sub.id) + '\')">✎</button>' +
                  '<button type="button" class="del-btn" title="Удалить" onclick="deleteTx(\'' + escapeJsAttr(sub.id) + '\')">✕</button>' +
                '</div>' +
              '</div>';
          }

          histHtml +=
            '<div class="tx-item">' +
              '<div class="tx-main tx-group-header" onclick="toggleGroup(\'' + escapeJsAttr(grp.key) + '\')">' +
                '<div class="tx-left">' +
                  '<div class="tx-title-row">' +
                    '<span class="tx-name">' + escapeHtml(grp.name) + '</span>' +
                    '<span class="tx-count-badge">' + grp.items.length + ' оп. ' + arrow + '</span>' +
                  '</div>' +
                  '<div class="tx-meta">' + catBadgeHtml + '<span>• ' + dateStr + '</span></div>' +
                '</div>' +
                '<div class="tx-right">' +
                  '<span class="' + amtCls + '">' + amtPrefix + formatMoney(grp.total) + '</span>' +
                '</div>' +
              '</div>' +
              '<div class="tx-sublist' + (isOpen ? ' open' : '') + '">' +
                subHtml +
              '</div>' +
            '</div>';
        }
      }
      listWrap.innerHTML = histHtml;
    }


    function showToast(msg) {
      var el = document.getElementById("appToast");
      if (!el) return;
      el.textContent = String(msg || "");
      el.classList.add("show");
      clearTimeout(showToast._t);
      showToast._t = setTimeout(function() { el.classList.remove("show"); }, 3000);
    }

    function showAppDialog(opts) {
      return new Promise(function(resolve) {
        var modal = document.getElementById("appDialogModal");
        if (!modal) {
          if (opts.prompt) resolve(window.prompt(opts.message || "", opts.defaultValue || ""));
          else if (opts.confirm) resolve(window.confirm(opts.message || ""));
          else { window.alert(opts.message || ""); resolve(true); }
          return;
        }
        var titleEl = document.getElementById("appDialogTitle");
        var bodyEl = document.getElementById("appDialogBody");
        var inpWrap = document.getElementById("appDialogInputWrap");
        var inpEl = document.getElementById("appDialogInput");
        var actionsEl = document.getElementById("appDialogActions");
        var closeBtn = document.getElementById("appDialogCloseBtn");

        titleEl.textContent = opts.title || "Уведомление";
        var dialogMessage = String(opts.message || "").replace(/\\r?\\n/g, "\n").replace(/\\n/g, "\n").replace(/\/n/g, "\n");
        bodyEl.innerHTML = escapeHtml(dialogMessage).replace(/\r?\n/g, "<br>");
        inpWrap.style.display = opts.prompt ? "block" : "none";
        inpEl.value = opts.defaultValue != null ? String(opts.defaultValue) : "";

        function finish(val) {
          modal.classList.remove("open");
          resolve(val);
        }

        closeBtn.onclick = function() { finish(opts.prompt ? null : false); };
        actionsEl.innerHTML = "";

        var okBtn = document.createElement("button");
        okBtn.type = "button";
        okBtn.textContent = opts.okText || "ОК";
        okBtn.onclick = function() { finish(opts.prompt ? inpEl.value : true); };
        actionsEl.appendChild(okBtn);

        if (opts.confirm || opts.prompt) {
          var cancelBtn = document.createElement("button");
          cancelBtn.type = "button";
          cancelBtn.className = "btn-sec";
          cancelBtn.textContent = opts.cancelText || "Отмена";
          cancelBtn.onclick = function() { finish(opts.prompt ? null : false); };
          actionsEl.appendChild(cancelBtn);
        }

        modal.classList.add("open");
        if (opts.prompt) setTimeout(function() { inpEl.focus(); inpEl.select(); }, 40);
      });
    }
    window.showAppDialog = showAppDialog;
    window.showToast = showToast;

    function toggleAssistantCat(id, button) {
      var body = document.getElementById(id);
      if (!body) return;
      var open = body.classList.toggle("open");
      if (button) button.setAttribute("aria-expanded", open ? "true" : "false");
    }

    var expandedMonthCats = {};
    function toggleMonthCat(key) {
      expandedMonthCats[key] = !expandedMonthCats[key];
      var body = document.getElementById("mcat_" + key);
      if (body) body.classList.toggle("open", !!expandedMonthCats[key]);
    }

    function goToTransactionFromMonth(txId, year, month) {
      viewYear = year;
      viewMonth = month;
      filterBySelectedDate = false;
      switchTab("history");
      render();
      setTimeout(function() { openTxEditModal(txId); }, 100);
    }

    var pendingImportBatch = null;
    function openImportPreview(opts) {
      var existingKeys = {};
      transactions.forEach(function(tx) {
        existingKeys[(tx.date || "").slice(0, 10) + "|" + String(tx.name || "").toLowerCase().trim() + "|" + roundMoney(tx.amount)] = true;
      });
      var ready = [], dupCount = 0, transferCount = 0, incSum = 0, expSum = 0;
      (opts.items || []).forEach(function(op) {
        if (op.isTransfer || isOwnTransfer(op.name)) { transferCount++; return; }
        var dObj = op.date instanceof Date ? op.date : new Date(op.date);
        if (isNaN(dObj.getTime())) dObj = new Date();
        var dIso = dObj.toISOString();
        var key = dIso.slice(0, 10) + "|" + String(op.name || "").toLowerCase().trim() + "|" + roundMoney(op.amount);
        if (existingKeys[key]) { dupCount++; return; }
        existingKeys[key] = true;
        if (op.type === "income") incSum = roundMoney(incSum + op.amount);
        else expSum = roundMoney(expSum + op.amount);
        ready.push({
          name: op.name,
          amount: roundMoney(op.amount),
          type: op.type,
          category: op.category || detectCategory(op.name, op.type) || (op.type === "income" ? "Доходы" : "Другое"),
          date: dIso,
          notes: op.notes || opts.defaultNote || "Импортировано из выписки"
        });
      });

      if (!ready.length) {
        showAppDialog({
          title: "Новых операций нет",
          message: "Все операции уже добавлены или являются переводами между своими счетами.\nДубликатов пропущено: " + dupCount + "\nПереводов пропущено: " + transferCount
        });
        return;
      }

      pendingImportBatch = { items: ready, source: opts.source || "import" };
      document.getElementById("importPreviewTitle").textContent = opts.title || "Предпросмотр импорта";
      document.getElementById("importPreviewWallet").value = opts.defaultWallet || "card";
      document.getElementById("importPreviewSummary").innerHTML =
        '<div>К добавлению: <strong>' + ready.length + ' оп.</strong> · Пропущено повторов: ' + dupCount + ', переводов: ' + transferCount + '</div>' +
        '<div style="margin-top:4px;">Доходы: <strong style="color:var(--success)">+' + formatMoney(incSum) + '</strong> · Расходы: <strong>' + formatMoney(expSum) + '</strong></div>';

      document.getElementById("importPreviewList").innerHTML = ready.slice(0, 100).map(function(op) {
        var dStr = new Date(op.date).toLocaleDateString("ru-RU");
        var sign = op.type === "income" ? "+" : "−";
        return '<div class="insight-row"><span>' + escapeHtml(op.name) + '<br><small class="small-muted">' + dStr + ' · ' + escapeHtml(op.category) + '</small></span><strong>' + sign + formatMoney(op.amount) + '</strong></div>';
      }).join("") + (ready.length > 100 ? '<div class="small-muted" style="padding:6px 0;">Показаны первые 100 из ' + ready.length + ' операций</div>' : '');

      document.getElementById("importPreviewModal").classList.add("open");
    }

    function closeImportPreview() {
      var m = document.getElementById("importPreviewModal");
      if (m) m.classList.remove("open");
      pendingImportBatch = null;
    }

    function confirmPendingImport() {
      if (!pendingImportBatch) return;
      var wallet = document.getElementById("importPreviewWallet").value || "card";
      var count = pendingImportBatch.items.length;
      pendingImportBatch.items.forEach(function(op, idx) {
        transactions.push({
          id: "imp_" + Date.now() + "_" + idx + "_" + Math.floor(Math.random() * 9999),
          name: op.name,
          amount: op.amount,
          category: op.category,
          type: op.type,
          wallet: wallet,
          householdMember: activeFamilyMember,
          notes: op.notes,
          date: op.date
        });
      });
      transactions.sort(function(a, b) { return new Date(b.date) - new Date(a.date); });
      saveAll();
      closeImportPreview();
      showToast("Добавлено операций: " + count);
    }

    function getLocalNotificationsPlugin() {
      return window.LocalNotifications ||
        (window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.LocalNotifications) ||
        null;
    }

    async function toggleAndroidNotifications(enabled) {
      uiPrefs.notificationsEnabled = !!enabled;
      saveAll();
      var plugin = getLocalNotificationsPlugin();
      var statusEl = document.getElementById("notifStatusText");
      if (!enabled) {
        if (plugin) {
          try { await plugin.cancel({ notifications: [{ id: 1001 }] }); } catch (e) {}
        }
        if (statusEl) statusEl.textContent = "Уведомления отключены.";
        return;
      }
      if (!plugin) {
        if (statusEl) statusEl.textContent = "Сохранено. В собранном Android APK будут работать локальные уведомления.";
        return;
      }
      try {
        var perm = await plugin.requestPermissions();
        if (perm.display !== "granted") {
          uiPrefs.notificationsEnabled = false;
          var cb = document.getElementById("notifEnabledToggle");
          if (cb) cb.checked = false;
          saveAll();
          showAppDialog({ title: "Нет разрешения", message: "Разрешите уведомления в настройках Android." });
          return;
        }
        await updateNotificationSchedule();
      } catch (e) {
        if (statusEl) statusEl.textContent = "Не удалось настроить уведомления: " + e.message;
      }
    }

    async function updateNotificationSchedule() {
      var timeInput = document.getElementById("notifTimeInput");
      var val = (timeInput && timeInput.value) || uiPrefs.notificationTime || "20:30";
      uiPrefs.notificationTime = val;
      saveAll();
      var plugin = getLocalNotificationsPlugin();
      var statusEl = document.getElementById("notifStatusText");
      if (!plugin || !uiPrefs.notificationsEnabled) return;
      var parts = val.split(":");
      var hour = parseInt(parts[0], 10) || 20;
      var minute = parseInt(parts[1], 10) || 30;
      try {
        await plugin.cancel({ notifications: [{ id: 1001 }] });
        await plugin.schedule({
          notifications: [{
            id: 1001,
            title: "Мои расходы",
            body: "Пора внести сегодняшние операции и проверить лимит.",
            schedule: { on: { hour: hour, minute: minute }, allowWhileIdle: true }
          }]
        });
        if (statusEl) statusEl.textContent = "Напоминание запланировано на " + val;
      } catch (e) {}
    }

    async function sendTestNotification() {
      var plugin = getLocalNotificationsPlugin();
      if (!plugin) {
        showToast("Тестовое уведомление (в браузере — тост).");
        return;
      }
      var perm = await plugin.requestPermissions();
      if (perm.display !== "granted") {
        showAppDialog({ title: "Нет разрешения", message: "Разрешите уведомления в настройках Android." });
        return;
      }
      await plugin.schedule({
        notifications: [{
          id: 1002,
          title: "Мои расходы v1.0.1",
          body: "Уведомления на устройстве работают!",
          schedule: { at: new Date(Date.now() + 1200) }
        }]
      });
      showToast("Тестовое уведомление отправлено.");
    }

    function toggleReduceMotion(disabled) {
      uiPrefs.reduceMotion = !!disabled;
      saveAll();
      document.body.classList.toggle("no-animations", uiPrefs.reduceMotion);
    }

    function syncExtraSettingsControls() {
      var nCb = document.getElementById("notifEnabledToggle");
      var nTime = document.getElementById("notifTimeInput");
      var rCb = document.getElementById("reduceMotionToggle");
      if (nCb) nCb.checked = !!uiPrefs.notificationsEnabled;
      if (nTime) nTime.value = uiPrefs.notificationTime || "20:30";
      if (rCb) rCb.checked = !!uiPrefs.reduceMotion;
    }

    function render() {
      var today = new Date();
      var allCats = getAllCategories();
      document.getElementById("currentMonth").textContent = monthNames[viewMonth] + " " + viewYear;
      document.getElementById("summaryMonthLabel").textContent = monthNamesGen[viewMonth] + " " + viewYear;
      document.getElementById("monthlyLimitInput").value = budgets.monthly > 0 ? budgets.monthly : "";

      /* Счета / кошельки */
      var wBals = computeWalletBalances();
      var wHtml = "";
      for (var wi = 0; wi < WALLETS.length; wi++) {
        var wObj = WALLETS[wi];
        wHtml +=
          '<div class="wallet-mini" onclick="openTransferModal()" title="Нажмите для перевода между счетами">' +
            '<div class="wallet-mini-name">' + wObj.label + '</div>' +
            '<div class="wallet-mini-val">' + formatMoney(wBals[wObj.id] || 0) + '</div>' +
            '<button type="button" class="wallet-adjust-btn" onclick="event.stopPropagation();setWalletBalance(\'' + wObj.id + '\')">Изменить остаток</button>' +
          '</div>';
      }
      document.getElementById("walletsStrip").innerHTML = wHtml;

      var prevMonth = viewMonth === 0 ? 11 : viewMonth - 1;
      var prevYear = viewMonth === 0 ? viewYear - 1 : viewYear;

      var monthExp = 0;
      var monthInc = 0;
      var prevMonthExp = 0;
      var todayExp = 0;
      var todayInc = 0;
      var expCnt = 0;
      var incCnt = 0;
      var catSums = {};
      var daysInViewedMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
      var dailyExpArr = new Array(daysInViewedMonth).fill(0);

      for (var i = 0; i < transactions.length; i++) {
        var tx = transactions[i];
        var txType = tx.type || "expense";
        var d = new Date(tx.date);

        if (d.getMonth() === viewMonth && d.getFullYear() === viewYear) {
          if (txType === "income") {
            monthInc = roundMoney(monthInc + tx.amount);
            incCnt++;
          } else {
            monthExp = roundMoney(monthExp + tx.amount);
            expCnt++;
            catSums[tx.category] = roundMoney((catSums[tx.category] || 0) + tx.amount);
            var dayIdx = d.getDate() - 1;
            if (dayIdx >= 0 && dayIdx < daysInViewedMonth) {
              dailyExpArr[dayIdx] = roundMoney(dailyExpArr[dayIdx] + tx.amount);
            }
          }
        } else if (d.getMonth() === prevMonth && d.getFullYear() === prevYear && txType === "expense") {
          prevMonthExp = roundMoney(prevMonthExp + tx.amount);
        }

        if (isSameDay(d, today)) {
          if (txType === "income") {
            todayInc = roundMoney(todayInc + tx.amount);
          } else {
            todayExp = roundMoney(todayExp + tx.amount);
          }
        }
      }

      var balance = roundMoney(monthInc - monthExp);
      var balEl = document.getElementById("monthBalance");
      balEl.textContent = (balance > 0 ? "+" : "") + formatMoney(balance);
      if (balance < 0) {
        balEl.classList.add("neg");
      } else {
        balEl.classList.remove("neg");
      }

      document.getElementById("monthExpense").textContent = formatMoney(monthExp);
      document.getElementById("todayExpense").textContent = formatMoney(todayExp);
      document.getElementById("expCount").textContent = expCnt;

      document.getElementById("monthIncome").textContent = "+" + formatMoney(monthInc);
      document.getElementById("todayIncome").textContent = "+" + formatMoney(todayInc);
      document.getElementById("incCount").textContent = incCnt;

      /* Среднее в день и сравнение с прошлым месяцем */
      var isCurrentCalendarMonth = (today.getFullYear() === viewYear && today.getMonth() === viewMonth);
      var elapsedDays = isCurrentCalendarMonth ? today.getDate() : daysInViewedMonth;
      var avgPerDay = elapsedDays > 0 ? roundMoney(monthExp / elapsedDays) : 0;

      var insightsHtml = '<span class="insight-pill">В среднем: <strong style="color:var(--text)">' + formatMoney(avgPerDay) + '/день</strong></span>';
      if (prevMonthExp > 0) {
        var diff = roundMoney(monthExp - prevMonthExp);
        var diffPct = Math.round((Math.abs(diff) / prevMonthExp) * 100);
        if (diff > 0) {
          insightsHtml += '<span class="insight-pill up">↑ +' + formatMoney(diff) + ' (+' + diffPct + '%) к ' + monthNamesShort[prevMonth] + '</span>';
        } else if (diff < 0) {
          insightsHtml += '<span class="insight-pill down">↓ −' + formatMoney(Math.abs(diff)) + ' (−' + diffPct + '%) к ' + monthNamesShort[prevMonth] + '</span>';
        } else {
          insightsHtml += '<span class="insight-pill">На уровне ' + monthNamesShort[prevMonth] + '</span>';
        }
      }
      document.getElementById("summaryInsights").innerHTML = insightsHtml;

      /* Общий лимит расходов и безопасный дневной бюджет */
      var gWrap = document.getElementById("globalBudgetWrap");
      var budgetSetupHint = document.getElementById("budgetSetupHint");
      var dailySafeLine = document.getElementById("dailySafeLine");
      var dailySafeValue = document.getElementById("dailySafeValue");
      if (budgets.monthly > 0) {
        gWrap.style.display = "block";
        budgetSetupHint.style.display = "none";
        var gPct = Math.min(100, Math.round((monthExp / budgets.monthly) * 100));
        var rawPct = Math.round((monthExp / budgets.monthly) * 100);
        var fillColor = rawPct >= 100 ? "var(--danger)" : (rawPct >= 80 ? "var(--warn)" : "var(--success)");
        document.getElementById("globalBudgetLabel").textContent = "Лимит расходов (" + rawPct + "%)";
        document.getElementById("globalBudgetVal").textContent = formatMoney(monthExp) + " / " + formatMoney(budgets.monthly);
        var fillEl = document.getElementById("globalBudgetFill");
        fillEl.style.width = gPct + "%";
        fillEl.style.background = fillColor;

        /* Показываем дневной ориентир только для текущего календарного месяца.
           В число оставшихся дней включаем сегодня. */
        if (isCurrentCalendarMonth) {
          var daysLeft = Math.max(1, daysInViewedMonth - today.getDate() + 1);
          var remainingLimit = roundMoney(Math.max(0, budgets.monthly - monthExp));
          var safePerDay = roundMoney(remainingLimit / daysLeft);
          dailySafeLine.style.display = "flex";
          document.getElementById("dailySafeLabel").textContent =
            monthExp > budgets.monthly ? "Лимит превышен — дневной бюджет" : "Сегодня можно потратить";
          dailySafeValue.textContent = formatMoney(safePerDay);
          dailySafeValue.classList.toggle("over", monthExp >= budgets.monthly);
        } else {
          dailySafeLine.style.display = "none";
          dailySafeValue.classList.remove("over");
        }
      } else {
        gWrap.style.display = "none";
        budgetSetupHint.style.display = "flex";
        dailySafeLine.style.display = "none";
        dailySafeValue.classList.remove("over");
      }

      var filterPill = document.getElementById("filterPill");
      if (filterBySelectedDate) {
        filterPill.style.display = "flex";
        document.getElementById("filterPillText").textContent = "Показаны операции за " + formatShortDateWithWeekday(selectedDate);
      } else {
        filterPill.style.display = "none";
      }

      /* Вкладка История (с кастомным анимированным выпадающим списком категорий) */
      var histEl = document.getElementById("tab-history");
      var allCatKeys = Object.keys(allCats);
      var currentCatColor = (historyCatFilter !== "all" && allCats[historyCatFilter]) ? allCats[historyCatFilter].color : "var(--accent)";
      var currentCatLabel = historyCatFilter === "all" ? "Все категории" : historyCatFilter;

      var ddOptionsHtml =
        '<div class="cd-option' + (historyCatFilter === 'all' ? ' selected' : '') + '" onclick="selectHistoryCatFilter(\'all\')">' +
          '<span class="dot-swatch" style="background:var(--accent)"></span>' +
          '<span>Все категории</span>' +
        '</div>';

      for (var co = 0; co < allCatKeys.length; co++) {
        var ck = allCatKeys[co];
        var ckColor = allCats[ck].color || "#94a3b8";
        ddOptionsHtml +=
          '<div class="cd-option' + (historyCatFilter === ck ? ' selected' : '') + '" onclick="selectHistoryCatFilter(\'' + escapeJsAttr(ck) + '\')">' +
            '<span class="dot-swatch" style="background:' + ckColor + '"></span>' +
            '<span>' + escapeHtml(ck) + '</span>' +
          '</div>';
      }

      histEl.innerHTML =
        '<div class="history-filters">' +
          '<div class="hf-row">' +
            '<input type="text" id="historySearchInput" value="' + escapeHtml(historySearch) + '" placeholder="🔍 Поиск: название, категория, заметка..." oninput="setHistorySearch(this.value)" />' +
          '</div>' +
          '<div class="hf-row">' +
            '<div class="hf-type-pills">' +
              '<button type="button" class="hf-pill' + (historyTypeFilter === 'all' ? ' active' : '') + '" onclick="setHistoryTypeFilter(\'all\')">Все</button>' +
              '<button type="button" class="hf-pill' + (historyTypeFilter === 'expense' ? ' active' : '') + '" onclick="setHistoryTypeFilter(\'expense\')">Расходы</button>' +
              '<button type="button" class="hf-pill' + (historyTypeFilter === 'income' ? ' active' : '') + '" onclick="setHistoryTypeFilter(\'income\')">Доходы</button>' +
            '</div>' +
            '<div class="custom-dropdown' + (catDropdownOpen ? ' open' : '') + '" id="historyCatDropdown">' +
              '<div class="cd-trigger" onclick="toggleCatDropdown(event)">' +
                '<div class="cd-trigger-left">' +
                  '<span class="dot-swatch" style="background:' + currentCatColor + '"></span>' +
                  '<span>' + escapeHtml(currentCatLabel) + '</span>' +
                '</div>' +
                '<span class="cd-arrow">▼</span>' +
              '</div>' +
              '<div class="cd-menu">' + ddOptionsHtml + '</div>' +
            '</div>' +
          '</div>' +
        '</div>' +
        '<div id="historyListWrap"></div>';

      renderHistoryListOnly();

      /* Вкладка Категории + График трат по дням месяца */
      var statsEl = document.getElementById("tab-stats");
      var sortedCats = Object.entries(catSums).sort(function(a, b) { return b[1] - a[1]; });
      var maxDaily = 0;
      var peakDayNum = 0;
      for (var di = 0; di < dailyExpArr.length; di++) {
        if (dailyExpArr[di] > maxDaily) {
          maxDaily = dailyExpArr[di];
          peakDayNum = di + 1;
        }
      }

      var barsHtml = "";
      for (var bi = 0; bi < dailyExpArr.length; bi++) {
        var valD = dailyExpArr[bi];
        var hPct = maxDaily > 0 ? Math.max(4, Math.round((valD / maxDaily) * 100)) : 4;
        var bCls = valD === 0 ? "d-bar zero" : (valD === maxDaily && maxDaily > 0 ? "d-bar peak" : "d-bar");
        var showLbl = (bi === 0 || (bi + 1) % 5 === 0 || bi === dailyExpArr.length - 1);
        barsHtml +=
          '<div class="d-bar-col" title="' + (bi + 1) + ' ' + monthNamesShort[viewMonth] + ': ' + formatMoney(valD) + '">' +
            '<div class="' + bCls + '" style="height:' + (valD === 0 ? 4 : hPct) + '%"></div>' +
            '<span class="d-bar-lbl">' + (showLbl ? (bi + 1) : '') + '</span>' +
          '</div>';
      }

      var statsHtml =
        '<div class="daily-chart-card">' +
          '<div class="daily-chart-head">' +
            '<span>Расходы по дням (' + monthNamesGen[viewMonth] + ')</span>' +
            '<span>' + (maxDaily > 0 ? ('Пик: ' + peakDayNum + ' ' + monthNamesShort[viewMonth] + ' (' + formatMoney(maxDaily) + ')') : 'Нет трат') + '</span>' +
          '</div>' +
          '<div class="daily-bars">' + barsHtml + '</div>' +
        '</div>' +
        '<div class="stats-toolbar">' +
          '<span class="stats-toolbar-title">Категории за ' + monthNamesGen[viewMonth] + ' ' + viewYear + '</span>' +
          '<button type="button" class="add-cat-small-btn" onclick="openCatModal({mode:\'manage\'})">⚙ Категории и лимиты</button>' +
        '</div>';

      var assistantCategoryHtml = '<div class="feature-card"><div class="feature-title">Расходы по категориям</div><p class="small-muted">Нажми на категорию, чтобы увидеть конкретные операции за выбранный месяц.</p>';
      if (sortedCats.length === 0) {
        assistantCategoryHtml += '<div class="empty">Нет расходов за ' + monthNamesGen[viewMonth] + ' ' + viewYear + '</div>';
      } else {
        for (var k = 0; k < sortedCats.length; k++) {
          var cName = sortedCats[k][0];
          var cSum = sortedCats[k][1];
          var sharePct = monthExp > 0 ? Math.round((cSum / monthExp) * 100) : 0;
          var baseColor = (allCats[cName] && allCats[cName].color) || "#38bdf8";
          var catLim = budgets.categories && budgets.categories[cName];
          var barWidth = sharePct;
          var barColor = baseColor;
          var limitNote = "";
          if (catLim && catLim > 0) {
            var limPct = Math.round((cSum / catLim) * 100);
            barWidth = Math.min(100, limPct);
            var limCls = limPct >= 100 ? "over" : (limPct >= 80 ? "warn" : "");
            if (limPct >= 100) barColor = "var(--danger)";
            else if (limPct >= 80) barColor = "var(--warn)";
            limitNote = '<span class="cat-limit-tag ' + limCls + '"> · лимит ' + formatMoney(catLim) + ' (' + limPct + '%)</span>';
          }
          var catOps = transactions.filter(function(tx) {
            var td = new Date(tx.date);
            return td.getFullYear() === viewYear && td.getMonth() === viewMonth &&
              (tx.type || "expense") !== "income" && tx.category === cName;
          }).sort(function(a,b) { return new Date(b.date)-new Date(a.date); });
          var assistantCatId = "assistant_cat_" + k;
          var ops = catOps.map(function(op) {
            var dt = new Date(op.date);
            return '<div class="m-cat-op" onclick="event.stopPropagation(); goToTransactionFromMonth(\'' + escapeJsAttr(op.id) + '\',' + viewYear + ',' + viewMonth + ')">' +
              '<div><div>' + escapeHtml(op.name) + '</div><small class="small-muted">' + dt.toLocaleDateString("ru-RU") + '</small></div>' +
              '<strong>' + formatMoney(op.amount) + ' →</strong></div>';
          }).join("");
          assistantCategoryHtml += '<div class="assistant-cat-group">' +
            '<button type="button" class="assistant-cat-head" aria-expanded="false" onclick="toggleAssistantCat(\'' + assistantCatId + '\',this)">' +
            '<span><span class="dot-swatch" style="background:' + baseColor + '"></span>' + escapeHtml(cName) +
            ' <small class="small-muted">(' + catOps.length + ')</small>' + limitNote + '</span>' +
            '<strong>' + formatMoney(cSum) + ' · ' + sharePct + '%　⌄</strong></button>' +
            '<div class="assistant-cat-body" id="' + assistantCatId + '">' + ops + '</div></div>';
        }
      }
      assistantCategoryHtml += '</div>';
      statsHtml = statsHtml;
      statsEl.innerHTML = statsHtml;
      var assistantHost = document.getElementById("tab-assistant");
      if (assistantHost) assistantHost.innerHTML = '<div class="assistant-page"><div class="feature-title">✨ Финансовый помощник</div><p class="small-muted">Советы и разбор операций за выбранный месяц — на основе данных этого устройства.</p>' + renderSmartAssistant(monthExp, daysInViewedMonth, today) + assistantCategoryHtml + '</div>';

      /* Вкладка Планы (Регулярные платежи + Копилки) */
      var plansEl = document.getElementById("tab-plans");
      var recHtml = "";
      if (recurringItems.length === 0) {
        recHtml = '<div style="font-size:12.5px;color:var(--muted);margin-top:8px;">Добавьте регулярные платежи (аренда, подписки, зарплата), чтобы вносить их в один клик.</div>';
      } else {
        for (var ri = 0; ri < recurringItems.length; ri++) {
          var rItem = recurringItems[ri];
          var rPref = rItem.type === "income" ? "+" : "−";
          var rColor = rItem.type === "income" ? "var(--success)" : "var(--text)";
          recHtml +=
            '<div class="plan-row">' +
              '<div class="plan-info">' +
                '<span class="plan-title">' + escapeHtml(rItem.name) + '</span>' +
                '<span class="plan-sub" style="color:' + rColor + '">' + rPref + formatMoney(rItem.amount) + ' • каждый месяц до ' + (rItem.dueDay || 1) + '-го числа' + (rItem.isSubscription ? ' • подписка' : '') + '</span>' +
              '</div>' +
              '<div class="plan-actions">' +
                '<button type="button" class="mini-act-btn" onclick="applyRecurringItem(\'' + escapeJsAttr(rItem.id) + '\')">Внести</button>' +
                '<button type="button" class="del-btn" onclick="deleteRecurringItem(\'' + escapeJsAttr(rItem.id) + '\')">✕</button>' +
              '</div>' +
            '</div>';
        }
      }

      var goalsHtml = "";
      if (savingsGoals.length === 0) {
        goalsHtml = '<div style="font-size:12.5px;color:var(--muted);margin-top:8px;">Создайте копилку для цели (отпуск, техника, подушка безопасности).</div>';
      } else {
        for (var gi = 0; gi < savingsGoals.length; gi++) {
          var gItem = savingsGoals[gi];
          var gPctVal = gItem.target > 0 ? Math.min(100, Math.round((gItem.saved / gItem.target) * 100)) : 0;
          goalsHtml +=
            '<div class="plan-row" style="flex-direction:column;align-items:stretch;">' +
              '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">' +
                '<div class="plan-info">' +
                  '<span class="plan-title">' + escapeHtml(gItem.name) + ' (' + gPctVal + '%)</span>' +
                  '<span class="plan-sub">' + formatMoney(gItem.saved) + ' из ' + formatMoney(gItem.target) + '</span>' +
                '</div>' +
                '<div class="plan-actions">' +
                  '<button type="button" class="mini-act-btn" onclick="topUpGoal(\'' + escapeJsAttr(gItem.id) + '\')">+ Пополнить</button>' +
                  '<button type="button" class="del-btn" onclick="deleteSavingsGoal(\'' + escapeJsAttr(gItem.id) + '\')">✕</button>' +
                '</div>' +
              '</div>' +
              '<div class="bar-bg" style="margin-top:6px;">' +
                '<div class="bar-fill" style="width:' + gPctVal + '%;background:var(--success);"></div>' +
              '</div>' +
            '</div>';
        }
      }

      plansEl.innerHTML =
        '<div class="plan-card">' +
          '<div class="cat-header">🔁 Регулярные платежи и подписки</div>' +
          '<div class="input-row">' +
            '<input type="text" id="recNameInput" placeholder="Название (Интернет, Аренда)" />' +
            '<input type="number" id="recAmountInput" placeholder="Сумма" style="max-width:105px;" />' +
          '</div>' +
          '<div class="input-row" style="margin-top:8px;align-items:center;">' +
            '<label class="field-label" style="margin:0;">Число месяца</label>' +
            '<input type="number" id="recDayInput" min="1" max="31" value="1" style="max-width:90px;" />' +
            '<span class="hint">Платёж повторяется ежемесячно; внесение — вручную кнопкой</span>' +
          '</div>' +
          '<label class="small-muted" style="display:flex;align-items:center;gap:7px;margin:8px 0;"><input type="checkbox" id="recIsSubscription" style="width:auto;"> Это подписка</label>' +
          '<div class="input-row" style="margin-top:8px;">' +
            '<select id="recTypeSelect">' +
              '<option value="expense">− Регулярный расход</option>' +
              '<option value="income">+ Регулярный доход</option>' +
            '</select>' +
            '<button type="button" onclick="addRecurringItem()">Добавить</button>' +
          '</div>' +
          recHtml +
        '</div>' +
        '<div class="plan-card">' +
          '<div class="cat-header">🎯 Копилки и цели накоплений</div>' +
          '<div class="input-row">' +
            '<input type="text" id="goalNameInput" placeholder="Цель (Например: Отпуск)" />' +
            '<input type="number" id="goalTargetInput" placeholder="Цель ₽" style="max-width:110px;" />' +
            '<button type="button" onclick="addSavingsGoal()">Создать</button>' +
          '</div>' +
          goalsHtml +
        '</div>' +
        '<div class="plan-card">' +
          '<div class="cat-header">🤝 Учёт долгов</div>' +
          '<div class="input-row"><input type="text" id="debtNameInput" placeholder="Кому / за что (например, Иван)" /><input type="number" id="debtAmountInput" min="0.01" step="0.01" placeholder="Сумма ₽" style="max-width:115px;" /></div>' +
          '<div class="input-row" style="margin-top:8px;"><select id="debtDirectionSelect"><option value="owed_to_me">Мне должны</option><option value="i_owe">Я должен</option></select><button type="button" onclick="addDebt()">Добавить долг</button></div>' +
          (debts.length ? debts.map(function(d) { var settled = d.remaining <= 0; return '<div class="plan-row"><div class="plan-info"><span class="plan-title">' + escapeHtml(d.name) + '</span><span class="plan-sub">' + (d.direction === "owed_to_me" ? 'Мне должны' : 'Я должен') + ': ' + formatMoney(d.remaining) + ' из ' + formatMoney(d.amount) + '</span></div><div class="plan-actions">' + (!settled ? '<button type="button" class="mini-act-btn" onclick="repayDebt(&quot;' + escapeJsAttr(d.id) + '&quot;)">Погасить</button>' : '<span class="debt-status">Закрыт</span>') + '<button type="button" class="del-btn" onclick="deleteDebt(&quot;' + escapeJsAttr(d.id) + '&quot;)">✕</button></div></div>'; }).join("") : '<div class="hint">Добавьте долг, чтобы видеть остаток и фиксировать возвраты.</div>') +
        '</div>';

      /* Вкладка Месяцы */
      var monthsEl = document.getElementById("tab-months");
      var monthMap = {};
      var curKey = today.getFullYear() + "-" + String(today.getMonth() + 1).padStart(2, "0");
      monthMap[curKey] = { year: today.getFullYear(), month: today.getMonth(), exp: 0, inc: 0 };

      for (var mIdx = 0; mIdx < transactions.length; mIdx++) {
        var mTx = transactions[mIdx];
        var mDate = new Date(mTx.date);
        var mKey = mDate.getFullYear() + "-" + String(mDate.getMonth() + 1).padStart(2, "0");
        if (!monthMap[mKey]) {
          monthMap[mKey] = { year: mDate.getFullYear(), month: mDate.getMonth(), exp: 0, inc: 0, catGroups: {} };
        }
        if ((mTx.type || "expense") === "income") {
          monthMap[mKey].inc = roundMoney(monthMap[mKey].inc + mTx.amount);
        } else {
          monthMap[mKey].exp = roundMoney(monthMap[mKey].exp + mTx.amount);
          var cKey = mTx.category || "Другое";
          if (!monthMap[mKey].catGroups[cKey]) monthMap[mKey].catGroups[cKey] = { total: 0, items: [] };
          monthMap[mKey].catGroups[cKey].total = roundMoney(monthMap[mKey].catGroups[cKey].total + mTx.amount);
          monthMap[mKey].catGroups[cKey].items.push(mTx);
        }
      }

      var sortedMonthKeys = Object.keys(monthMap).sort().reverse();
      var monthsHtml = "";
      var compareNow = monthMap[curKey] || { exp: 0, inc: 0 };
      var prevDate = new Date(today.getFullYear(), today.getMonth() - 1, 1);
      var prevKey = prevDate.getFullYear() + "-" + String(prevDate.getMonth() + 1).padStart(2, "0");
      var comparePrev = monthMap[prevKey] || { exp: 0, inc: 0 };
      var expDelta = roundMoney(compareNow.exp - comparePrev.exp);
      var incDelta = roundMoney(compareNow.inc - comparePrev.inc);
      var expDeltaLabel = comparePrev.exp > 0 ? ((expDelta > 0 ? "+" : "") + Math.round(expDelta / comparePrev.exp * 100) + "%") : "нет базы";
      var incDeltaLabel = comparePrev.inc > 0 ? ((incDelta > 0 ? "+" : "") + Math.round(incDelta / comparePrev.inc * 100) + "%") : "нет базы";
      monthsHtml += '<div class="compare-card"><strong>📊 Этот месяц vs прошлый</strong><div class="hint">' + monthNames[ today.getMonth() ] + ' ' + today.getFullYear() + ' и ' + monthNames[prevDate.getMonth()] + ' ' + prevDate.getFullYear() + '</div><div class="compare-grid"><div class="compare-cell"><small>Расходы</small><strong style="color:' + (expDelta > 0 ? 'var(--danger)' : 'var(--success)') + '">' + formatMoney(compareNow.exp) + '</strong><small>Изменение: ' + (expDelta > 0 ? '+' : '') + formatMoney(expDelta) + ' (' + expDeltaLabel + ')</small></div><div class="compare-cell"><small>Доходы</small><strong style="color:var(--success)">' + formatMoney(compareNow.inc) + '</strong><small>Изменение: ' + (incDelta > 0 ? '+' : '') + formatMoney(incDelta) + ' (' + incDeltaLabel + ')</small></div></div></div>';

      for (var mk = 0; mk < sortedMonthKeys.length; mk++) {
        var itemM = monthMap[sortedMonthKeys[mk]];
        var isCurrentView = (itemM.year === viewYear && itemM.month === viewMonth);
        var mBal = roundMoney(itemM.inc - itemM.exp);
        var balColor = mBal < 0 ? "var(--danger)" : (mBal > 0 ? "var(--success)" : "var(--text)");

        var prevItemM = (mk + 1 < sortedMonthKeys.length) ? monthMap[sortedMonthKeys[mk + 1]] : null;
        var diffLine = "";
        if (prevItemM && prevItemM.exp > 0) {
          var mDiff = roundMoney(itemM.exp - prevItemM.exp);
          var mDiffPct = Math.round((Math.abs(mDiff) / prevItemM.exp) * 100);
          if (mDiff > 0) {
            diffLine = '<div class="mc-diff" style="color:var(--danger);">Расходы выше на ' + formatMoney(mDiff) + ' (+' + mDiffPct + '%) по сравнению с предыдущим месяцем</div>';
          } else if (mDiff < 0) {
            diffLine = '<div class="mc-diff" style="color:var(--success);">Расходы ниже на ' + formatMoney(Math.abs(mDiff)) + ' (−' + mDiffPct + '%) по сравнению с предыдущим месяцем</div>';
          }
        }

        monthsHtml +=
          '<div class="month-card' + (isCurrentView ? ' active-month' : '') + '" onclick="selectViewMonth(' + itemM.year + ',' + itemM.month + ')">' +
            '<div class="mc-top">' +
              '<span class="mc-title">' + monthNames[itemM.month] + ' ' + itemM.year + '</span>' +
              '<span class="mc-badge">' + (isCurrentView ? 'Выбран сейчас' : 'Открыть →') + '</span>' +
            '</div>' +
            '<div class="mc-grid">' +
              '<div class="mc-box">' +
                '<div class="mc-box-lbl">Расходы</div>' +
                '<div class="mc-box-val">' + formatMoney(itemM.exp) + '</div>' +
              '</div>' +
              '<div class="mc-box">' +
                '<div class="mc-box-lbl">Доходы</div>' +
                '<div class="mc-box-val" style="color:var(--success)">+' + formatMoney(itemM.inc) + '</div>' +
              '</div>' +
              '<div class="mc-box">' +
                '<div class="mc-box-lbl">Остаток</div>' +
                '<div class="mc-box-val" style="color:' + balColor + '">' + (mBal > 0 ? '+' : '') + formatMoney(mBal) + '</div>' +
              '</div>' +
            '</div>' +
            diffLine +
            (function() {
              var cg = itemM.catGroups || {};
              var cKeys = Object.keys(cg).sort(function(a, b) { return cg[b].total - cg[a].total; });
              if (!cKeys.length) return "";
              var inner = cKeys.map(function(ck, cIdx) {
                var grp = cg[ck];
                var mCatKey = sortedMonthKeys[mk] + "_" + cIdx;
                var isOpen = !!expandedMonthCats[mCatKey];
                var opsHtml = grp.items.map(function(op) {
                  var dOp = new Date(op.date);
                  var dLbl = dOp.toLocaleDateString("ru-RU", { day: "2-digit", month: "2-digit" });
                  return '<div class="m-cat-op" onclick="event.stopPropagation(); goToTransactionFromMonth(\'' + escapeJsAttr(op.id) + '\',' + itemM.year + ',' + itemM.month + ')">' +
                    '<div><div>' + escapeHtml(op.name) + '</div><small class="small-muted">' + dLbl + '</small></div>' +
                    '<strong>' + formatMoney(op.amount) + ' →</strong>' +
                  '</div>';
                }).join("");
                return '<div class="m-cat-group">' +
                  '<div class="m-cat-head" onclick="event.stopPropagation(); toggleMonthCat(\'' + mCatKey + '\')">' +
                    '<span>' + escapeHtml(ck) + ' <small class="small-muted">(' + grp.items.length + ')</small></span>' +
                    '<strong>' + formatMoney(grp.total) + ' ▾</strong>' +
                  '</div>' +
                  '<div class="m-cat-body' + (isOpen ? ' open' : '') + '" id="mcat_' + mCatKey + '">' + opsHtml + '</div>' +
                '</div>';
              }).join("");
              return '<div style="margin-top:8px;">' + inner + '</div>';
            })() +
          '</div>';
      }
      monthsEl.innerHTML = monthsHtml;
    }

    function switchTab(target) {
      var root = target === "history" || target === "plans" ? "finance" :
                 target === "calendar" ? "calendar" :
                 target === "assistant" ? "assistant" :
                 target === "stats" || target === "months" ? "analytics" : "settings";
      mainSection = root;
      var tabs = document.querySelectorAll(".tab");
      for (var i = 0; i < tabs.length; i++) {
        if (tabs[i].getAttribute("data-tab") === target) tabs[i].classList.add("active");
        else tabs[i].classList.remove("active");
      }
      var ids = ["history", "stats", "plans", "months", "calendar", "assistant", "changelog", "backup"];
      for (var j = 0; j < ids.length; j++) {
        var el = document.getElementById("tab-" + ids[j]);
        if (el) el.style.display = ids[j] === target ? "block" : "none";
      }
      var finance = root === "finance";
      document.querySelector(".summary-card").style.display = finance ? "block" : "none";
      document.getElementById("inputBox").style.display = finance ? "block" : "none";
      document.getElementById("learnBox").style.display = finance ? "" : "none";
      document.getElementById("filterPill").style.display = (target === "history" && filterBySelectedDate) ? "flex" : "none";
      renderMainSubnav();
      renderBottomNav();
      if (el) {
        el.classList.remove("tab-panel-anim");
        void el.offsetWidth;
        el.classList.add("tab-panel-anim");
      }
      if (target === "calendar") renderCalendarPage();
      if (target === "backup") { renderNavSettings(); renderFamilySettings(); syncExtraSettingsControls(); }
      tgHaptic("light");
    }

    var SECTION_TABS = {
      finance: [{id:"history",label:"История"},{id:"plans",label:"Цели, долги и подписки"}],
      calendar: [{id:"calendar",label:"Календарь"}],
      assistant: [{id:"assistant",label:"Финансовый помощник"}],
      analytics: [{id:"stats",label:"Категории и аналитика"},{id:"months",label:"Месяцы и сравнение"}],
      settings: [{id:"backup",label:"Настройки и данные"},{id:"changelog",label:"История версий"}]
    };

    function showMainSection(section) {
      if (section === "calendar") switchTab("calendar");
      else if (section === "assistant") switchTab("assistant");
      else if (section === "analytics") switchTab("stats");
      else if (section === "settings") switchTab("backup");
      else switchTab("history");
    }

    function renderMainSubnav() {
      var wrap = document.getElementById("mainSubnav");
      if (!wrap) return;
      var arr = SECTION_TABS[mainSection] || SECTION_TABS.finance;
      wrap.innerHTML = arr.map(function(t) {
        var tab = document.getElementById("tab-" + t.id);
        var active = tab && tab.style.display !== "none";
        return '<button type="button" class="' + (active ? 'active' : '') + '" onclick="switchTab(\'' + t.id + '\')">' + t.label + '</button>';
      }).join("");
    }

    function renderBottomNav() {
      var wrap = document.getElementById("bottomNav");
      if (!wrap) return;
      var defs = {
        finance:{label:"Финансы",icon:"💳"},
        calendar:{label:"Календарь",icon:"📅"},
        assistant:{label:"Помощник",icon:"✨"},
        analytics:{label:"Аналитика",icon:"📊"},
        settings:{label:"Настройки",icon:"⚙️"}
      };
      var order = ["finance","calendar","assistant","analytics","settings"];
      wrap.innerHTML = order.map(function(k) {
        return '<button type="button" class="bottom-nav-btn ' + (k === "assistant" ? "assistant-nav " : "") + (mainSection === k ? "active" : "") + '" onclick="showMainSection(\'' + k + '\')"><span class="nav-ico">' + defs[k].icon + '</span><span>' + defs[k].label + '</span></button>';
      }).join("");
    };

    function moveNavItem(id, delta) {
      var idx = navOrder.indexOf(id), next = idx + delta;
      if (idx < 0 || next < 0 || next >= navOrder.length) return;
      var tmp = navOrder[idx]; navOrder[idx] = navOrder[next]; navOrder[next] = tmp;
      uiPrefs.navOrder = navOrder; saveAll(); renderNavSettings(); renderBottomNav();
    }

    function toggleNavItem(id, enabled) {
      if (id === "finance" || id === "settings") return;
      if (enabled) hiddenNav = hiddenNav.filter(function(x){ return x !== id; });
      else if (hiddenNav.indexOf(id) === -1) hiddenNav.push(id);
      uiPrefs.hiddenNav = hiddenNav; saveAll(); renderNavSettings(); renderBottomNav();
    }

    function renderNavSettings() {
      var wrap = document.getElementById("navSettingsList");
      if (!wrap) return;
      var defs = {finance:"Финансы",calendar:"Календарь",analytics:"Аналитика",settings:"Настройки"};
      wrap.innerHTML = navOrder.map(function(k) {
        var locked = k === "finance" || k === "settings";
        var checked = hiddenNav.indexOf(k) === -1;
        return '<div class="nav-settings-row"><span>' + defs[k] + '</span><span class="nav-settings-actions"><button type="button" onclick="moveNavItem(\'' + k + '\',-1)">↑</button><button type="button" onclick="moveNavItem(\'' + k + '\',1)">↓</button><label><input type="checkbox" style="width:auto" ' + (checked ? 'checked' : '') + (locked ? ' disabled' : '') + ' onchange="toggleNavItem(\'' + k + '\',this.checked)"> Видно</label></span></div>';
      }).join("");
    }

    function addFamilyMember() {
      var input = document.getElementById("familyMemberInput");
      var name = (input.value || "").trim();
      if (!name) return;
      if (familyMembers.some(function(m){return m.toLowerCase()===name.toLowerCase();})) { alert("Такой участник уже есть."); return; }
      familyMembers.push(name); input.value = ""; saveAll(); renderFamilySettings(); renderFamilySelector();
    }

    function removeFamilyMember(name) {
      if (name === "Я" || familyMembers.length <= 1) { alert("Нельзя удалить последний профиль или «Я»."); return; }
      familyMembers = familyMembers.filter(function(m){return m !== name;});
      if (activeFamilyMember === name) activeFamilyMember = familyMembers[0];
      saveAll(); renderFamilySettings(); renderFamilySelector();
    }

    function setActiveFamilyMember(name) {
      activeFamilyMember = familyMembers.indexOf(name) >= 0 ? name : familyMembers[0];
      safeSet("fin_family_active_v1", activeFamilyMember);
    }

    function renderFamilySelector() {
      var sel = document.getElementById("activeFamilyMember");
      if (!sel) return;
      sel.innerHTML = familyMembers.map(function(m){return '<option value="' + escapeHtml(m) + '">' + escapeHtml(m) + '</option>';}).join("");
      sel.value = activeFamilyMember;
    }

    function renderFamilySettings() {
      var wrap = document.getElementById("familyMembersList");
      if (!wrap) return;
      wrap.innerHTML = familyMembers.map(function(m){return '<div class="nav-settings-row"><span>' + escapeHtml(m) + '</span><button type="button" class="del-btn" onclick="removeFamilyMember(\'' + escapeJsAttr(m) + '\')">Удалить</button></div>';}).join("");
      renderFamilySelector();
    }

    function renderCalendarPage() {
      var wrap = document.getElementById("tab-calendar");
      if (!wrap) return;
      var now = new Date(), y = calViewYear, m = calViewMonth;
      var first = new Date(y,m,1), offset = (first.getDay()+6)%7, days = new Date(y,m+1,0).getDate();
      var events = {};
      transactions.forEach(function(tx) {
        var d = new Date(tx.date);
        if (d.getFullYear()===y && d.getMonth()===m) {
          var k = d.getDate(); if (!events[k]) events[k]=[];
          events[k].push({label:tx.name,amount:tx.amount,type:tx.type||"expense",kind:"Операция"});
        }
      });
      recurringItems.forEach(function(r) {
        var day = Math.min(r.dueDay || 1, days);
        if (!events[day]) events[day]=[];
        events[day].push({label:r.name,amount:r.amount,type:r.type,kind:r.isSubscription?"Подписка":"План"});
      });
      var grid = "";
      ["Пн","Вт","Ср","Чт","Пт","Сб","Вс"].forEach(function(x){grid+='<div class="small-muted" style="text-align:center;padding:4px 0;">'+x+'</div>';});
      for (var z=0;z<offset;z++) grid+='<div class="calendar-page-day" style="opacity:.2"></div>';
      for (var day=1;day<=days;day++) {
        var cls = "calendar-page-day" + (events[day]?" has-event":"") + (day===now.getDate()&&m===now.getMonth()&&y===now.getFullYear()?" today":"");
        grid+='<button type="button" class="'+cls+'" onclick="showCalendarDay('+y+','+m+','+day+')">'+day+'</button>';
      }
      var count = Object.keys(events).reduce(function(a,k){return a+events[k].length;},0);
      wrap.innerHTML = '<div class="feature-card"><div class="cal-header"><button class="cal-nav" onclick="changePageCalendar(-1)">‹</button><strong>'+monthNames[m]+' '+y+'</strong><button class="cal-nav" onclick="changePageCalendar(1)">›</button></div><div class="calendar-page-grid">'+grid+'</div><p class="small-muted" style="margin-top:9px;">Отмечены дни с операциями и регулярными платежами. Событий: '+count+'</p></div><div class="feature-card" id="calendarDayDetails"><div class="feature-title">События месяца</div><div class="small-muted">Выберите день.</div></div>';
    }

    function changePageCalendar(delta) {
      calViewMonth += delta;
      if (calViewMonth < 0) { calViewMonth=11; calViewYear--; }
      if (calViewMonth > 11) { calViewMonth=0; calViewYear++; }
      renderCalendarPage();
    }

    function showCalendarDay(y,m,day) {
      var dateObj = new Date(y,m,day);
      var txs = transactions.filter(function(tx){var td=new Date(tx.date);return td.getFullYear()===y&&td.getMonth()===m&&td.getDate()===day;});
      var recs = recurringItems.filter(function(r){return Math.min(r.dueDay||1,new Date(y,m+1,0).getDate())===day;});
      var wrap = document.getElementById("calendarDayDetails");
      var items = txs.map(function(tx){return '<div class="insight-row"><span>'+escapeHtml(tx.name)+' <small class="small-muted">• '+(tx.type==="income"?"доход":"расход")+'</small></span><strong>'+formatMoney(tx.amount)+'</strong></div>';}).join("");
      items += recs.map(function(r){return '<div class="insight-row"><span>'+escapeHtml(r.name)+' <small class="small-muted">• '+(r.isSubscription?"подписка":"платёж")+'</small></span><strong>'+formatMoney(r.amount)+'</strong></div>';}).join("");
      wrap.innerHTML = '<div class="feature-title">'+dateObj.toLocaleDateString("ru-RU",{day:"numeric",month:"long"})+'</div>'+(items||'<div class="small-muted">На эту дату событий нет.</div>');
    }

    function renderSmartAssistant(monthExp, daysInViewedMonth, today) {
      var elapsed = (today.getFullYear() === viewYear && today.getMonth() === viewMonth) ? today.getDate() : daysInViewedMonth;
      var remaining = Math.max(0, daysInViewedMonth - elapsed);
      var projected = elapsed > 0 ? roundMoney((monthExp / elapsed) * daysInViewedMonth) : 0;
      var mode = assistantMode || "balanced";

      var monthInc = 0;
      var cats = {};
      var subsTotal = 0;
      recurringItems.forEach(function(r) {
        if (r.type !== "income") subsTotal = roundMoney(subsTotal + (Number(r.amount) || 0));
      });
      transactions.forEach(function(tx) {
        var d = new Date(tx.date);
        if (d.getFullYear() === viewYear && d.getMonth() === viewMonth) {
          if ((tx.type || "expense") === "income") monthInc = roundMoney(monthInc + tx.amount);
          else cats[tx.category] = roundMoney((cats[tx.category] || 0) + tx.amount);
        }
      });

      var sortedCats = Object.keys(cats).sort(function(a, b) { return cats[b] - cats[a]; });
      var topCat = sortedCats[0];
      var topCatSum = topCat ? cats[topCat] : 0;
      var openDebts = debts.reduce(function(a, d) { return a + (d.direction === "i_owe" ? (Number(d.remaining) || 0) : 0); }, 0);
      var goalsGap = savingsGoals.reduce(function(a, g) { return a + Math.max(0, (Number(g.target) || 0) - (Number(g.saved) || 0)); }, 0);

      var tips = [];
      if (mode === "gentle") {
        var step5 = roundMoney(monthExp * 0.05);
        tips.push("Спокойный шаг: −5% к расходам месяца сохранит около " + formatMoney(step5) + " без жёстких ограничений.");
        if (topCat) tips.push("Больше всего в этом месяце ушло на «" + topCat + "» (" + formatMoney(topCatSum) + "). Можно просто присмотреться к разовым покупкам.");
        if (budgets.monthly > 0) {
          var leftG = roundMoney(budgets.monthly - monthExp);
          tips.push(leftG >= 0 ? "До ориентира месяца остаётся " + formatMoney(leftG) + " на " + remaining + " дн." : "Ориентир превышен на " + formatMoney(Math.abs(leftG)) + " — без паники, перестроим план в следующем месяце.");
        }
      } else if (mode === "strict") {
        if (budgets.monthly > 0) {
          var remS = roundMoney(budgets.monthly - monthExp);
          var capDay = remaining > 0 ? roundMoney(Math.max(0, remS) / remaining) : 0;
          tips.push(remS >= 0 ? "Лимит дня: не более " + formatMoney(capDay) + "/сут. на оставшиеся " + remaining + " дн. (остаток " + formatMoney(remS) + ")." : "ПРЕВЫШЕНИЕ лимита на " + formatMoney(Math.abs(remS)) + ". Остановите несрочные траты.");
        } else {
          tips.push("Лимит не задан. Рекомендуемый лимит старта: " + formatMoney(roundMoney(monthExp * 0.9 || 25000)) + ".");
        }
        if (topCat && topCatSum > 0) tips.push("Главная зона экономии: «" + topCat + "» (" + formatMoney(topCatSum) + "). Срез 15% даст +" + formatMoney(roundMoney(topCatSum * 0.15)) + ".");
        if (openDebts > 0 || goalsGap > 0) tips.push("Долги к возврату: " + formatMoney(openDebts) + " · Не хватает до целей: " + formatMoney(goalsGap) + ".");
      } else {
        if (budgets.monthly > 0) {
          var diffP = roundMoney(projected - budgets.monthly);
          tips.push(diffP > 0 ? "Темп ведёт к прогнозу " + formatMoney(projected) + " — возможен перерасход на " + formatMoney(diffP) + "." : "Прогноз " + formatMoney(projected) + " вписывается в лимит " + formatMoney(budgets.monthly) + ".");
        }
        if (topCat) tips.push("Лидер трат: «" + topCat + "» (" + formatMoney(topCatSum) + "). Экономия 10% даст " + formatMoney(roundMoney(topCatSum * 0.1)) + ".");
        if (subsTotal > 0) tips.push("Регулярные расходы и подписки по плану: " + formatMoney(subsTotal) + "/мес.");
      }

      var modeBar =
        '<div class="hf-type-pills" style="margin:10px 0;">' +
          '<button type="button" class="hf-pill' + (mode === "gentle" ? " active" : "") + '" onclick="saveAssistantMode(\'gentle\')">Мягкий</button>' +
          '<button type="button" class="hf-pill' + (mode === "balanced" ? " active" : "") + '" onclick="saveAssistantMode(\'balanced\')">Сбалансированный</button>' +
          '<button type="button" class="hf-pill' + (mode === "strict" ? " active" : "") + '" onclick="saveAssistantMode(\'strict\')">Строгий</button>' +
        '</div>';

      return '<div class="feature-card">' +
        '<div class="feature-title">✨ Финансовый помощник</div>' +
        modeBar +
        '<div class="insight-row"><span>Прогноз расходов до конца месяца</span><strong>' + formatMoney(projected) + '</strong></div>' +
        '<div class="insight-row"><span>Доходы / Расходы месяца</span><strong>' + formatMoney(monthInc) + ' / ' + formatMoney(monthExp) + '</strong></div>' +
        '<div class="insight-row"><span>Осталось дней</span><strong>' + remaining + '</strong></div>' +
        '<div style="margin-top:10px;display:flex;flex-direction:column;gap:8px;">' +
          tips.map(function(t) { return '<div class="assistant-tip">' + escapeHtml(t) + '</div>'; }).join("") +
        '</div>' +
      '</div>';
    }

    function parseCsvRows(text) {
      var firstLine = String(text).split(/\r?\n/)[0] || "";
      var counts = {";":0,",":0,"\t":0}, quoted = false;
      for (var n=0;n<firstLine.length;n++) {
        var ch=firstLine[n];
        if (ch==='"') quoted=!quoted;
        else if (!quoted && counts.hasOwnProperty(ch)) counts[ch]++;
      }
      var delimiter = counts[";"] >= counts[","] && counts[";"] >= counts["\t"] ? ";" :
                      (counts["\t"] > counts[","] ? "\t" : ",");
      var rows=[], row=[], field="", inQuotes=false;
      for (var i=0;i<text.length;i++) {
        var c=text[i], next=text[i+1];
        if (c==='"' && inQuotes && next==='"') {field+='"';i++;}
        else if (c==='"') inQuotes=!inQuotes;
        else if (c===delimiter && !inQuotes) {row.push(field);field="";}
        else if ((c==="\n"||c==="\r")&&!inQuotes) {
          if(field.length||row.length){row.push(field);rows.push(row);}
          row=[];field="";if(c==="\r"&&next==="\n")i++;
        } else field+=c;
      }
      if(field.length||row.length){row.push(field);rows.push(row);}
      return rows;
    }

    var pdfJsLoadPromise = null;
    function loadPdfJs() {
      if (window.pdfjsLib) return Promise.resolve(window.pdfjsLib);
      if (pdfJsLoadPromise) return pdfJsLoadPromise;
      pdfJsLoadPromise = new Promise(function(resolve, reject) {
        var sources = [
          {script:"vendor/pdf.min.js",worker:"vendor/pdf.worker.min.js"},
          {script:"https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js",worker:"https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js"}
        ];
        function trySource(index) {
          if (index>=sources.length) { reject(new Error("Не удалось загрузить модуль чтения PDF. Проверьте подключение к интернету и повторите попытку.")); return; }
          var script=document.createElement("script");
          script.src=sources[index].script;
          script.onload=function() {
            if (!window.pdfjsLib) { trySource(index+1); return; }
            window.pdfjsLib.GlobalWorkerOptions.workerSrc=sources[index].worker;
            resolve(window.pdfjsLib);
          };
          script.onerror=function(){trySource(index+1);};
          document.head.appendChild(script);
        }
        trySource(0);
      });
      return pdfJsLoadPromise;
    }

    function pdfTextLines(items) {
      var groups = [];
      items.forEach(function(item) {
        var value = String(item.str || "").trim();
        if (!value) return;
        var y = Number(item.transform && item.transform[5]) || 0;
        var x = Number(item.transform && item.transform[4]) || 0;
        var group = groups.find(function(g) { return Math.abs(g.y - y) < 2.5; });
        if (!group) { group = {y:y, parts:[]}; groups.push(group); }
        group.parts.push({x:x,text:value});
      });
      groups.sort(function(a,b) { return b.y-a.y; });
      return groups.map(function(g) {
        g.parts.sort(function(a,b) { return a.x-b.x; });
        return g.parts.map(function(p) { return p.text; }).join(" ").replace(/\s+/g," ").trim();
      });
    }

    function parseVtbPdfItems(items) {
      var groups = [];
      (items || []).forEach(function(item) {
        var value = String(item.str || "").trim();
        if (!value) return;
        var x = Number(item.transform && item.transform[4]) || 0;
        var y = Number(item.transform && item.transform[5]) || 0;
        var group = null;
        for (var gi=0;gi<groups.length;gi++) {
          if (Math.abs(groups[gi].y-y)<2.5) { group=groups[gi]; break; }
        }
        if (!group) { group={y:y,parts:[]}; groups.push(group); }
        group.parts.push({x:x,text:value});
      });
      groups.sort(function(a,b){return b.y-a.y;});

      var rows=[];
      groups.forEach(function(group) {
        var parts=group.parts.slice().sort(function(a,b){return a.x-b.x;});
        var firstDate=null, secondDate=null, amount=null;
        parts.forEach(function(part) {
          if (/^\d{2}\.\d{2}\.\d{4}$/.test(part.text)) {
            if (part.x<75 && !firstDate) firstDate=part.text;
            else if (part.x>=75 && part.x<150 && !secondDate) secondDate=part.text;
          }
          if (part.x>=150 && part.x<250 && amount===null) {
            var am=part.text.replace(/[\s\u00a0]/g,"").match(/^(-?[\d]+[.,]\d{2})$/);
            if (am) amount=Number(am[1].replace(",","."));
          }
        });
        if (firstDate && secondDate && amount!==null && isFinite(amount) && amount!==0) {
          rows.push({y:group.y,date:firstDate,signedAmount:amount,name:""});
        }
      });
      if (!rows.length) return [];

      var descriptionLines=[];
      groups.forEach(function(group) {
        var parts=group.parts.filter(function(part){return part.x>=390;}).sort(function(a,b){return a.x-b.x;});
        if (!parts.length) return;
        descriptionLines.push({y:group.y,text:parts.map(function(part){return part.text;}).join(" ")});
      });

      var blocks=[];
      descriptionLines.forEach(function(line) {
        var last=blocks.length?blocks[blocks.length-1]:null;
        if (last && Math.abs(last.lastY-line.y)<=10) {
          last.text+=" "+line.text;
          last.lastY=line.y;
          last.minY=Math.min(last.minY,line.y);
          last.maxY=Math.max(last.maxY,line.y);
        } else {
          blocks.push({text:line.text,lastY:line.y,minY:line.y,maxY:line.y});
        }
      });

      blocks.forEach(function(block) {
        var text=String(block.text||"").replace(/\s+/g," ").trim();
        if (/^(Описание операции|Наименование получателя|Отправителя|Дата и время|Сумма операции|Приход|Расход)\b/i.test(text)) return;
        if (/Период выписки|Информация о счёте|Баланс на начало|Баланс на конец|Поступления\s+\d/i.test(text)) return;
        var center=(block.minY+block.maxY)/2;
        var nearest=null, distance=Infinity;
        rows.forEach(function(row) {
          var d=Math.abs(row.y-center);
          if (d<distance) {distance=d;nearest=row;}
        });
        if (nearest && distance<=42) nearest.name+=" "+text;
      });

      var found=[];
      rows.forEach(function(row) {
        var name=String(row.name||"").replace(/\s+/g," ").trim();
        name=name.replace(/Наименование|Описание операции|Описание|получателя\/|Отправителя|Дата и время|Дата|время|банком|Сумма|валюте|счета\/карты|Приход|Расход/gi,"").replace(/\s+/g," ").trim();
        name=name.replace(/^(RUB\s*)+/i,"").replace(/[.\s]+$/g,"");
        if (!name) name=row.signedAmount>0?"Поступление по выписке":"Расход по выписке";
        var parts=row.date.split(".");
        var dateObj=new Date(Number(parts[2]),Number(parts[1])-1,Number(parts[0]),12,0,0);
        found.push({
          date:dateObj,
          name:name.slice(0,180),
          amount:Math.abs(row.signedAmount),
          type:row.signedAmount>0?"income":"expense"
        });
      });
      return found;
    }

    function getImportWallet(defaultWallet) {
      var defaultChoice=defaultWallet==="vtb_master"?"4":"1";
      var answer=prompt("Куда импортировать операции?\n1 — Карта\n2 — Наличные\n3 — Накопительный счёт\n4 — ВТБ мастер-счёт", defaultChoice);
      if (answer===null) return null;
      if (["1","2","3","4"].indexOf(answer)<0) { alert("Введите номер от 1 до 4."); return null; }
      return answer==="2"?"cash":(answer==="3"?"savings":(answer==="4"?"vtb_master":"card"));
    }
    function isOwnTransfer(name) {
      return /(перевод между своими|между своими счетами|перевод на свой|перевод со своего|собственные средства|внутренний перевод|перевод себе)/i.test(String(name||""));
    }
    function saveAssistantMode(value) {
      if (["gentle","balanced","strict"].indexOf(value)<0) return;
      assistantMode=value; safeSet("fin_assistant_mode_v1",assistantMode);
      syncAssistantModeControl();
      saveAll();
      showToast("Режим помощника сохранён.");
    }
    function syncAssistantModeControl() {
      var el=document.getElementById("assistantModeSelect"); if(el) el.value=assistantMode;
    }

    function importBankPdf(event) {
      var file=event.target.files&&event.target.files[0];
      if (!file) return;
      var reader=new FileReader();
      reader.onload=async function() {
        try {
          var pdfjs=await loadPdfJs();
          var pdf=await pdfjs.getDocument({data:new Uint8Array(reader.result)}).promise;
          var parsed=[], documentText="";
          for (var pageNo=1;pageNo<=pdf.numPages;pageNo++) {
            var page=await pdf.getPage(pageNo);
            var content=await page.getTextContent();
            (content.items||[]).forEach(function(item){documentText+=" "+String(item.str||"");});
            parsed=parsed.concat(parseVtbPdfItems(content.items));
          }
          if (!parsed.length) {
            showAppDialog({ title: "Операции не найдены", message: "Не удалось найти операции в PDF. Поддерживаются текстовые выписки с датами и суммами в таблице; сканы без текстового слоя требуют OCR." });
            return;
          }
          var detectedMaster=/40817810600658352709/.test(documentText);
          openImportPreview({
            title: "Предпросмотр PDF-выписки",
            items: parsed,
            defaultWallet: detectedMaster ? "vtb_master" : "card",
            defaultNote: "Импортировано из PDF-выписки",
            source: "pdf"
          });
        } catch(e) {
          showAppDialog({ title: "Ошибка PDF", message: "Не удалось прочитать PDF: " + (e && e.message ? e.message : String(e)) });
        } finally { event.target.value=""; }
      };
      reader.onerror=function(){ showAppDialog({ title: "Ошибка файла", message: "Не удалось открыть выбранный PDF-файл." }); event.target.value=""; };
      reader.readAsArrayBuffer(file);
    }

    function importVtbJson(event) {
      var file = event.target.files && event.target.files[0];
      if (!file) return;
      var reader = new FileReader();
      reader.onload = function(ev) {
        try {
          var data = JSON.parse(String(ev.target.result || ""));
          if (!data || data.format !== "my-expenses-import-v1" || !Array.isArray(data.operations)) {
            showAppDialog({ title: "Неверный формат", message: "Это не подготовленная JSON-выписка ВТБ. Нужен формат my-expenses-import-v1." });
            return;
          }
          var normalized = [];
          data.operations.forEach(function(op) {
            var dateText = String(op.date || "");
            if (!/^\d{4}-\d{2}-\d{2}$/.test(dateText)) return;
            var amount = Math.abs(Number(op.amount || 0));
            if (!isFinite(amount) || amount <= 0) return;
            var isTr = !!(op.internal_transfer || op.type === "internal_transfer" || op.type === "transfer");
            var type = op.type === "income" || Number(op.income || 0) > 0 ? "income" : "expense";
            var name = String(op.description || op.name || "Операция ВТБ").trim();
            var cat = (typeof op.category === "string" && op.category.trim()) ? op.category.trim() : null;
            normalized.push({
              date: new Date(dateText + "T12:00:00"),
              name: name,
              amount: roundMoney(amount),
              type: type,
              category: cat,
              isTransfer: isTr,
              notes: "Импортировано из персональной JSON-выписки ВТБ" + (op.category_confidence ? " · уверенность категории: " + op.category_confidence : "")
            });
          });
          openImportPreview({
            title: "Предпросмотр выписки ВТБ (JSON)",
            items: normalized,
            defaultWallet: "vtb_master",
            source: "vtb_json"
          });
        } catch (err) {
          showAppDialog({ title: "Ошибка JSON", message: "Не удалось прочитать JSON-выписку: " + (err && err.message ? err.message : String(err)) });
        } finally { event.target.value = ""; }
      };
      reader.onerror = function() { showAppDialog({ title: "Ошибка файла", message: "Не удалось открыть выбранный JSON-файл." }); event.target.value = ""; };
      reader.readAsText(file);
    }

    function importBankCsv(event) {
      var file=event.target.files&&event.target.files[0]; if(!file)return;
      var reader=new FileReader();
      reader.onload=function(){
        try {
          var rows=parseCsvRows(String(reader.result||"").replace(/^\uFEFF/,""));
          if(rows.length<2){showAppDialog({title:"Пустой CSV",message:"В CSV не найдены строки операций."});return;}
          var headers=rows[0].map(function(x){return x.trim().toLowerCase();});
          function findCol(keys){return headers.findIndex(function(h){return keys.some(function(k){return h.indexOf(k)>=0;});});}
          var dateCol=findCol(["дата","date"]), nameCol=findCol(["название","описание","назначение","операция","description","merchant","details","name"]);
          var amountCol=findCol(["сумма","amount"]), incomeCol=findCol(["приход","зачисление","credit"]), expenseCol=findCol(["расход","списание","debit"]);
          var typeCol=findCol(["тип","type"]), categoryCol=findCol(["категория","category"]);
          if(nameCol<0||(amountCol<0&&incomeCol<0&&expenseCol<0)){showAppDialog({title:"Заголовки CSV",message:"Не удалось определить столбцы названия операции и суммы."});return;}
          function parseNum(v){return Number(String(v||"").replace(/[\s\u00a0]/g,"").replace(",",".").replace(/[^0-9.\-]/g,""))||0;}
          function parseDate(raw) {
            var dt=raw?new Date(raw):new Date();
            if(raw && isNaN(dt.getTime())) {
              var dm=raw.match(/^(\d{1,2})[./-](\d{1,2})[./-](\d{4})/);
              if(dm) dt=new Date(+dm[3],+dm[2]-1,+dm[1]);
            }
            return isNaN(dt.getTime())?new Date():dt;
          }
          var items = [];
          for(var r=1;r<rows.length;r++){
            var cells=rows[r], name=(cells[nameCol]||"").trim(); if(!name)continue;
            var dateObj=parseDate(dateCol>=0?(cells[dateCol]||"").trim():"");
            var amount=amountCol>=0?parseNum(cells[amountCol]):0, type="expense";
            if(incomeCol>=0||expenseCol>=0) {
              var inc=incomeCol>=0?parseNum(cells[incomeCol]):0, exp=expenseCol>=0?parseNum(cells[expenseCol]):0;
              if(inc>0){amount=inc;type="income";} else if(exp>0){amount=exp;type="expense";}
            } else if(typeCol>=0 && /доход|income|credit|приход/i.test(cells[typeCol]||"")) type="income";
            else if(amount<0){type="expense";amount=Math.abs(amount);}
            if(!isFinite(amount)||amount<=0)continue;
            var cat=categoryCol>=0?(cells[categoryCol]||"").trim():"";
            items.push({
              date: dateObj,
              name: name,
              amount: roundMoney(amount),
              type: type,
              category: cat || null,
              notes: "Импортировано из CSV"
            });
          }
          openImportPreview({
            title: "Предпросмотр CSV-выписки",
            items: items,
            defaultWallet: "card",
            defaultNote: "Импортировано из CSV",
            source: "csv"
          });
        } catch(e){showAppDialog({title:"Ошибка CSV",message:"Не удалось прочитать CSV: "+e.message});}
        event.target.value="";
      };
      reader.readAsText(file);
    }

    function getFullBackupPayload() {
      return {
        transactions: transactions,
        customDict: customDict,
        userCategories: userCategories,
        categoryOverrides: categoryOverrides,
        budgets: budgets,
        quickTemplates: quickTemplates,
        recurringItems: recurringItems,
        savingsGoals: savingsGoals,
        debts: debts,
        walletAdjustments: walletAdjustments,
        uiPrefs: uiPrefs,
        assistantMode: assistantMode,
        familyMembers: familyMembers,
        activeFamilyMember: activeFamilyMember
      };
    }

    function applyRestoredData(data) {
      if (!data || !Array.isArray(data.transactions)) return false;
      transactions = data.transactions;
      customDict = data.customDict || {};
      userCategories = data.userCategories || {};
      categoryOverrides = data.categoryOverrides || {};
      budgets = data.budgets || { monthly: 0, categories: {} };
      quickTemplates = Array.isArray(data.quickTemplates) ? data.quickTemplates : DEFAULT_TEMPLATES.slice();
      recurringItems = Array.isArray(data.recurringItems) ? data.recurringItems : [];
      savingsGoals = Array.isArray(data.savingsGoals) ? data.savingsGoals : [];
      debts = Array.isArray(data.debts) ? data.debts : [];
      walletAdjustments = data.walletAdjustments || { card: 0, cash: 0, savings: 0 };
      familyMembers = Array.isArray(data.familyMembers) && data.familyMembers.length ? data.familyMembers : ["Я"];
      activeFamilyMember = data.activeFamilyMember || familyMembers[0] || "Я";
      assistantMode = ["gentle","balanced","strict"].indexOf(data.assistantMode)>=0 ? data.assistantMode : "balanced";
      if (data.uiPrefs) {
        uiPrefs = data.uiPrefs;
        navOrder = Array.isArray(uiPrefs.navOrder) ? uiPrefs.navOrder : ["finance","calendar","analytics","settings"];
        hiddenNav = Array.isArray(uiPrefs.hiddenNav) ? uiPrefs.hiddenNav : [];
        applyUiPrefs();
      }
      saveAll();
      return true;
    }

    /* Быстрый перенос через текст (без скачивания файла) */
    function copySyncCode() {
      var jsonStr = JSON.stringify(getFullBackupPayload());
      var encoded = "FIN_SYNC_V1:" + btoa(unescape(encodeURIComponent(jsonStr)));
      var area = document.getElementById("syncCodeArea");
      area.value = encoded;
      area.select();
      try {
        navigator.clipboard.writeText(encoded).then(function() {
          alert("Код данных скопирован! Отправьте его себе в «Избранное» в Telegram, чтобы загрузить на другом устройстве.");
        }).catch(function() {
          document.execCommand("copy");
          alert("Код данных скопирован в буфер обмена!");
        });
      } catch (e) {
        document.execCommand("copy");
        alert("Код данных помещён в поле ниже и скопирован.");
      }
      tgHaptic("success");
    }

    function applySyncCode() {
      var raw = document.getElementById("syncCodeArea").value.trim();
      if (!raw) {
        alert("Сначала вставьте код переноса в текстовое поле.");
        return;
      }
      try {
        var jsonText = raw;
        if (raw.indexOf("FIN_SYNC_V1:") === 0) {
          var b64 = raw.slice("FIN_SYNC_V1:".length).trim();
          jsonText = decodeURIComponent(escape(atob(b64)));
        }
        var parsed = JSON.parse(jsonText);
        if (applyRestoredData(parsed)) {
          document.getElementById("syncCodeArea").value = "";
          alert("Данные успешно перенесены и загружены!");
          tgHaptic("success");
        } else {
          alert("Неверный формат данных.");
        }
      } catch (err) {
        alert("Не удалось прочитать код переноса. Проверьте, что он скопирован полностью.");
      }
    }

    function exportJson() {
      var blob = new Blob([JSON.stringify(getFullBackupPayload(), null, 2)], { type: "application/json" });
      var a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = "finance_backup_" + new Date().toISOString().slice(0, 10) + ".json";
      a.click();
    }

    function exportCsv() {
      var rows = [["Дата", "Тип", "Счёт", "Название", "Категория", "Сумма"]];
      for (var i = 0; i < transactions.length; i++) {
        var t = transactions[i];
        var typeLabel = (t.type === "income") ? "Доход" : "Расход";
        var wLabel = getWalletInfo(t.wallet || "card").short;
        rows.push([
          new Date(t.date).toLocaleString("ru-RU"),
          typeLabel,
          wLabel,
          '"' + String(t.name).replace(/"/g, '""') + '"',
          '"' + String(t.category).replace(/"/g, '""') + '"',
          String(t.amount).replace(".", ",")
        ]);
      }
      var csv = "\uFEFF" + rows.map(function(r) { return r.join(";"); }).join("\n");
      var blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
      var a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = "finance_" + new Date().toISOString().slice(0, 10) + ".csv";
      a.click();
    }

    function triggerImport() {
      document.getElementById("importFile").click();
    }

    function importJson(e) {
      var file = e.target.files && e.target.files[0];
      if (!file) return;
      var reader = new FileReader();
      reader.onload = function(ev) {
        try {
          var data = JSON.parse(ev.target.result);
          if (data && data.format === "my-expenses-import-v1") {
            alert("Это банковская выписка ВТБ, а не резервная копия приложения. Используйте кнопку «Импорт моей выписки ВТБ (JSON)».");
            return;
          }
          if (applyRestoredData(data)) {
            alert("Данные успешно восстановлены!");
            render();
          } else {
            alert("Файл прочитан, но формат резервной копии не распознан. Данные не изменены.");
          }
        } catch (err) {
          alert("Ошибка чтения JSON: " + (err && err.message ? err.message : "неверный формат"));
        } finally { e.target.value = ""; }
      };
      reader.onerror = function() { alert("Не удалось прочитать выбранный JSON-файл."); e.target.value = ""; };
      reader.readAsText(file);
    }

   document.addEventListener("DOMContentLoaded", function () {
  applyUiPrefs();
  updateDateUI();
  renderQuickTemplates();
  render();
  renderFamilySelector();
  showMainSection("finance");
  renderBottomNav();
  renderMainSubnav();
});
  
