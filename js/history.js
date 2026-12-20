// Loads, deletes, and compares only the signed-in user's Supabase analyses.
(() => {
  const body = document.getElementById("history-body");
  if (!body) return;

  const client = window.mchambuziSupabase;
  const emptyState = document.getElementById("empty-state");
  const tableWrap = document.getElementById("history-table-wrap");
  const compareControls = document.getElementById("compare-controls");
  const compareMessage = document.getElementById("compare-message");
  const compareSection = document.getElementById("compare-section");
  const historyStatus = document.getElementById("history-status");
  const numberFormat = new Intl.NumberFormat("sw-TZ", { maximumFractionDigits: 2 });
  const percentKeys = new Set(["roe", "roa", "netMargin", "revenueGrowth", "profitGrowth", "dividendYield"]);
  const ratioNames = [
    ["eps", "EPS · Faida kwa hisa"],
    ["pe", "P/E"],
    ["pb", "P/B"],
    ["roe", "ROE"],
    ["roa", "ROA"],
    ["debtToEquity", "Debt-to-Equity"],
    ["currentRatio", "Current Ratio"],
    ["netMargin", "Net Profit Margin"],
    ["revenueGrowth", "Revenue Growth"],
    ["profitGrowth", "Profit Growth"],
    ["dividendYield", "Dividend Yield"],
    ["operatingCashFlow", "OCF Proxy"]
  ];
  let analyses = [];
  let authReady = false;

  function setStatus(message, kind = "") {
    historyStatus.textContent = message;
    historyStatus.dataset.state = kind;
    historyStatus.hidden = !message;
  }
  function formatDate(dateString) {
    const date = new Date(dateString);
    return Number.isNaN(date.getTime()) ? "—" : new Intl.DateTimeFormat("sw-TZ", { dateStyle: "medium" }).format(date);
  }
  function formatRatio(key, value) {
    if (value === null || value === undefined || !Number.isFinite(Number(value))) return "Haipatikani";
    const formatted = numberFormat.format(Number(value));
    if (key === "eps" || key === "operatingCashFlow") return `TZS ${formatted}`;
    return percentKeys.has(key) ? `${formatted}%` : formatted;
  }
  function renderRows() {
    body.replaceChildren();
    analyses.forEach((item) => {
      const tr = document.createElement("tr");
      const checkboxCell = document.createElement("td");
      const checkbox = document.createElement("input");
      checkbox.type = "checkbox";
      checkbox.className = "compare-checkbox";
      checkbox.value = item.id;
      checkbox.setAttribute("aria-label", `Chagua ${item.company_name} kwa ulinganisho`);
      checkboxCell.append(checkbox);

      const company = document.createElement("th");
      company.scope = "row";
      company.className = "company-cell";
      company.textContent = item.company_name;
      const period = document.createElement("td");
      period.className = "period-cell";
      period.textContent = item.period;
      const score = document.createElement("td");
      const chip = document.createElement("span");
      chip.className = "score-chip";
      chip.textContent = `${item.score}/100`;
      score.append(chip);
      const verdict = document.createElement("td");
      verdict.textContent = item.verdict;
      const date = document.createElement("td");
      date.textContent = formatDate(item.created_at);
      const action = document.createElement("td");
      const deleteButton = document.createElement("button");
      deleteButton.type = "button";
      deleteButton.className = "delete-button";
      deleteButton.dataset.deleteId = item.id;
      deleteButton.textContent = "Futa";
      deleteButton.setAttribute("aria-label", `Futa uchambuzi wa ${item.company_name}`);
      action.append(deleteButton);
      tr.append(checkboxCell, company, period, score, verdict, date, action);
      body.append(tr);
    });

    tableWrap.hidden = analyses.length === 0;
    emptyState.hidden = analyses.length > 0;
    compareControls.hidden = analyses.length < 2;
    updateCompareMessage();
  }
  function updateCompareMessage() {
    const selected = document.querySelectorAll(".compare-checkbox:checked").length;
    compareMessage.textContent = selected === 0
      ? "Chagua kampuni mbili, kisha bonyeza “Linganisha”."
      : selected === 1
        ? "Chagua kampuni moja zaidi ili kulinganisha."
        : selected === 2
          ? "Kampuni mbili zimechaguliwa."
          : "Chagua kampuni mbili pekee.";
    document.getElementById("compare-button").disabled = selected !== 2;
  }
  async function loadAnalyses() {
    const session = window.mchambuziSession;
    if (!client || !session) {
      analyses = [];
      renderRows();
      setStatus(client ? "" : window.mchambuziSupabaseError, client ? "" : "error");
      return;
    }

    setStatus("Inapakia historia yako...");
    try {
      const { data, error } = await client
        .from("analyses")
        .select("id, company_name, period, ratios, score, verdict, created_at")
        .order("created_at", { ascending: false });
      if (error) throw error;
      analyses = data || [];
      renderRows();
      setStatus("");
    } catch (error) {
      analyses = [];
      body.replaceChildren();
      tableWrap.hidden = true;
      emptyState.hidden = true;
      compareControls.hidden = true;
      setStatus("Historia haikuweza kupakiwa. Hakiki muunganisho na mipangilio ya hifadhidata kisha ujaribu tena.", "error");
      console.error("Imeshindikana kupakia uchambuzi kutoka Supabase.", error);
    }
  }
  function renderComparison(first, second) {
    const head = document.getElementById("compare-head");
    head.replaceChildren();
    const headerRow = document.createElement("tr");
    [`Uwiano`, `${first.company_name} · ${first.period}`, `${second.company_name} · ${second.period}`].forEach((text) => {
      const th = document.createElement("th");
      th.scope = "col";
      th.textContent = text;
      headerRow.append(th);
    });
    head.append(headerRow);

    const compareBody = document.getElementById("compare-body");
    compareBody.replaceChildren();
    const rows = [["Alama ya thamani", "score", false], ...ratioNames.map(([key, name]) => [name, key, true])];
    rows.forEach(([label, key, isRatio]) => {
      const tr = document.createElement("tr");
      const name = document.createElement("th");
      name.scope = "row";
      name.textContent = label;
      const firstValue = document.createElement("td");
      const secondValue = document.createElement("td");
      firstValue.textContent = isRatio ? formatRatio(key, first.ratios[key]) : `${first.score}/100`;
      secondValue.textContent = isRatio ? formatRatio(key, second.ratios[key]) : `${second.score}/100`;
      tr.append(name, firstValue, secondValue);
      compareBody.append(tr);
    });
    const verdictRow = document.createElement("tr");
    const verdictName = document.createElement("th");
    verdictName.scope = "row";
    verdictName.textContent = "Uamuzi wa zana";
    const firstVerdict = document.createElement("td");
    firstVerdict.textContent = first.verdict;
    const secondVerdict = document.createElement("td");
    secondVerdict.textContent = second.verdict;
    verdictRow.append(verdictName, firstVerdict, secondVerdict);
    compareBody.append(verdictRow);
    compareSection.hidden = false;
    compareSection.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  body.addEventListener("click", async (event) => {
    const button = event.target.closest("[data-delete-id]");
    if (!button || !client) return;
    button.disabled = true;
    setStatus("Inafuta uchambuzi...");
    try {
      const { error } = await client.from("analyses").delete().eq("id", button.dataset.deleteId);
      if (error) throw error;
      compareSection.hidden = true;
      await loadAnalyses();
      setStatus("Uchambuzi umefutwa.");
    } catch (error) {
      button.disabled = false;
      setStatus("Uchambuzi haukufutwa. Jaribu tena baada ya kukagua muunganisho.", "error");
      console.error("Imeshindikana kufuta uchambuzi kwenye Supabase.", error);
    }
  });
  body.addEventListener("change", (event) => {
    if (event.target.matches(".compare-checkbox")) updateCompareMessage();
  });
  document.getElementById("compare-button").addEventListener("click", () => {
    const ids = Array.from(document.querySelectorAll(".compare-checkbox:checked"), (checkbox) => checkbox.value);
    if (ids.length !== 2) return;
    const selected = analyses.filter((item) => ids.includes(item.id));
    if (selected.length === 2) renderComparison(selected[0], selected[1]);
  });
  document.getElementById("close-compare").addEventListener("click", () => {
    compareSection.hidden = true;
  });

  document.addEventListener("mchambuzi:auth", (event) => {
    if (!authReady) return;
    if (event.detail.session) {
      loadAnalyses();
    } else {
      analyses = [];
      body.replaceChildren();
      tableWrap.hidden = true;
      emptyState.hidden = true;
      compareControls.hidden = true;
      compareSection.hidden = true;
      setStatus("");
    }
  });

  window.mchambuziAuthReady?.then((session) => {
    authReady = true;
    if (session) loadAnalyses();
    else if (!client) setStatus(window.mchambuziSupabaseError, "error");
    else setStatus("");
  });
})();
