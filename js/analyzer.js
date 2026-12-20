// Ratio definitions and scoring thresholds are centralized here for easy review and tuning.
(() => {
  const THRESHOLDS = Object.freeze({
    roe: { value: 15, operator: ">", label: "Zaidi ya 15%" },
    debtToEquity: { value: 1, operator: "<", label: "Chini ya 1" },
    currentRatio: { value: 1.5, operator: ">", label: "Zaidi ya 1.5" },
    pe: { value: 15, operator: "<", label: "Chini ya 15" },
    pb: { value: 1.5, operator: "<", label: "Chini ya 1.5" },
    revenueGrowth: { value: 0, operator: ">", label: "Zaidi ya 0%" },
    profitGrowth: { value: 0, operator: ">", label: "Zaidi ya 0%" },
    netMargin: { value: 10, operator: ">", label: "Zaidi ya 10%" },
    operatingCashFlow: { value: 0, operator: ">", label: "Zaidi ya TZS 0" },
    dividendYield: { value: 0, operator: ">", label: "Zaidi ya 0%" }
  });
  const form = document.getElementById("analysis-form");
  if (!form) return;

  const resultsSection = document.getElementById("results");
  const summary = document.getElementById("form-errors");
  const fields = Array.from(form.querySelectorAll("input"));
  const formatNumber = new Intl.NumberFormat("sw-TZ", { maximumFractionDigits: 2 });
  let latestAnalysis = null;

  const ratioRows = [
    { key: "eps", label: "EPS · Faida kwa hisa", display: (value) => formatMoney(value), threshold: "Hakuna kizingiti", scored: false },
    { key: "pe", label: "P/E · Bei / faida", display: (value) => formatRatio(value), threshold: THRESHOLDS.pe.label, scored: true },
    { key: "pb", label: "P/B · Bei / thamani ya vitabu", display: (value) => formatRatio(value), threshold: THRESHOLDS.pb.label, scored: true },
    { key: "roe", label: "ROE · Faida / mtaji", display: formatPercent, threshold: THRESHOLDS.roe.label, scored: true },
    { key: "roa", label: "ROA · Faida / mali", display: formatPercent, threshold: "Taarifa tu", scored: false },
    { key: "debtToEquity", label: "Debt-to-Equity · Deni / mtaji", display: formatRatio, threshold: THRESHOLDS.debtToEquity.label, scored: true },
    { key: "currentRatio", label: "Current Ratio · Uwiano wa muda mfupi", display: formatRatio, threshold: THRESHOLDS.currentRatio.label, scored: true },
    { key: "netMargin", label: "Net Profit Margin · Faida halisi / mapato", display: formatPercent, threshold: THRESHOLDS.netMargin.label, scored: true },
    { key: "revenueGrowth", label: "Revenue Growth · Ukuaji wa mapato", display: formatPercent, threshold: THRESHOLDS.revenueGrowth.label, scored: true },
    { key: "profitGrowth", label: "Profit Growth · Ukuaji wa faida", display: formatPercent, threshold: THRESHOLDS.profitGrowth.label, scored: true },
    { key: "dividendYield", label: "Dividend Yield · Mavuno ya gawio", display: formatPercent, threshold: THRESHOLDS.dividendYield.label, scored: true },
    { key: "operatingCashFlow", label: "OCF Proxy · Mtiririko wa uendeshaji", display: (value) => formatMoney(value), threshold: THRESHOLDS.operatingCashFlow.label, scored: true }
  ];

  function formatMoney(value) {
    return value === null ? "Haipatikani" : `TZS ${formatNumber.format(value)}`;
  }
  function formatPercent(value) {
    return value === null ? "Haipatikani" : `${formatNumber.format(value)}%`;
  }
  function formatRatio(value) {
    return value === null ? "Haipatikani" : formatNumber.format(value);
  }
  function setFieldError(field, message) {
    const errorElement = document.getElementById(`${field.id}-error`);
    field.setAttribute("aria-invalid", message ? "true" : "false");
    if (errorElement) {
      errorElement.textContent = message;
      if (message) field.setAttribute("aria-describedby", errorElement.id);
      else field.removeAttribute("aria-describedby");
    }
  }
  function validateField(field) {
    let message = "";
    const value = field.value.trim();
    if (!value) {
      message = "Sehemu hii inahitajika.";
    } else if (field.type === "number") {
      const number = Number(value);
      if (!Number.isFinite(number)) message = "Ingiza namba halali.";
      else if (number < 0) message = "Namba hasi haziruhusiwi.";
      else if (field.id === "shares" && number <= 0) message = "Idadi ya hisa lazima iwe zaidi ya sifuri.";
      else if (field.id === "equity" && number === 0) message = "Mtaji wa wanahisa hauwezi kuwa sifuri.";
      else if (field.id === "sharePrice" && number === 0) message = "Bei ya hisa lazima iwe zaidi ya sifuri.";
      else if (field.id === "assets" && number === 0) message = "Jumla ya mali lazima iwe zaidi ya sifuri.";
      else if (field.id === "currentLiabilities" && number === 0) message = "Madeni ya muda mfupi lazima yawe zaidi ya sifuri.";
      else if (number < Number(field.min)) message = `Thamani ya chini ni ${field.min}.`;
    } else if (field.id === "company" && value.length < 2) {
      message = "Jina la kampuni liwe na angalau herufi 2.";
    } else if (field.id === "period" && value.length < 2) {
      message = "Ingiza kipindi cha ripoti.";
    }
    setFieldError(field, message);
    return !message;
  }
  function readForm() {
    const data = Object.fromEntries(new FormData(form).entries());
    const numeric = {};
    fields.filter((field) => field.type === "number").forEach((field) => {
      numeric[field.name] = Number(data[field.name]);
    });
    return {
      company: String(data.company).trim(),
      period: String(data.period).trim(),
      ...numeric
    };
  }
  function percentageChange(current, previous) {
    return previous > 0 ? ((current - previous) / previous) * 100 : null;
  }
  function calculate(input) {
    const eps = input.profitCurrent / input.shares;
    const bookValuePerShare = input.equity / input.shares;
    return {
      eps,
      pe: eps > 0 ? input.sharePrice / eps : null,
      pb: bookValuePerShare > 0 ? input.sharePrice / bookValuePerShare : null,
      roe: (input.profitCurrent / input.equity) * 100,
      roa: (input.profitCurrent / input.assets) * 100,
      debtToEquity: input.liabilities / input.equity,
      currentRatio: input.currentAssets / input.currentLiabilities,
      netMargin: input.revenueCurrent > 0 ? (input.profitCurrent / input.revenueCurrent) * 100 : null,
      revenueGrowth: percentageChange(input.revenueCurrent, input.revenuePrevious),
      profitGrowth: percentageChange(input.profitCurrent, input.profitPrevious),
      dividendYield: (input.dividend / input.sharePrice) * 100,
      operatingCashFlow: input.operatingCashFlow
    };
  }
  function passes(key, value) {
    if (value === null || !Number.isFinite(value)) return false;
    const threshold = THRESHOLDS[key];
    if (key === "pe" || key === "pb") return value > 0 && value < threshold.value;
    return threshold.operator === ">" ? value > threshold.value : value < threshold.value;
  }
  function scoreRatios(ratios) {
    const scored = Object.keys(THRESHOLDS);
    const earned = scored.filter((key) => passes(key, ratios[key])).length * 10;
    const verdict = earned >= 70 ? "Inavutia kwa muda mrefu" : earned >= 40 ? "Wastani" : "Epuka kwa sasa";
    const description = earned >= 70
      ? "Vigezo vingi vya msingi vimefikiwa. Endelea na utafiti wa kina; alama hii si pendekezo la uwekezaji."
      : earned >= 40
        ? "Baadhi ya vigezo vimefikiwa na vingine havijafikiwa. Chunguza kwa makini kabla ya uamuzi."
        : "Vigezo vichache vimefikiwa. Kagua takwimu na sababu za matokeo kabla ya kuendelea.";
    return { score: earned, verdict, description };
  }
  function render(input, ratios, scoring) {
    document.getElementById("results-title").textContent = `Muhtasari: ${input.company}`;
    document.getElementById("results-subtitle").textContent = `Kipindi: ${input.period}`;
    document.getElementById("score-verdict").textContent = scoring.verdict;
    document.getElementById("score-number").textContent = String(scoring.score);
    document.getElementById("score-description").textContent = scoring.description;
    const progress = document.getElementById("score-progress");
    progress.setAttribute("aria-valuenow", String(scoring.score));
    document.getElementById("score-progress-bar").style.width = `${scoring.score}%`;
    document.getElementById("key-eps").textContent = formatMoney(ratios.eps);
    document.getElementById("key-pe").textContent = formatRatio(ratios.pe);
    document.getElementById("key-roe").textContent = formatPercent(ratios.roe);
    document.getElementById("key-yield").textContent = formatPercent(ratios.dividendYield);

    const body = document.getElementById("results-body");
    body.replaceChildren();
    ratioRows.forEach((row) => {
      const value = ratios[row.key];
      const passed = row.scored ? passes(row.key, value) : null;
      const tr = document.createElement("tr");
      const name = document.createElement("th");
      name.scope = "row";
      name.textContent = row.label;
      const result = document.createElement("td");
      result.textContent = row.display(value);
      const threshold = document.createElement("td");
      threshold.textContent = row.threshold;
      const status = document.createElement("td");
      status.textContent = row.scored ? (passed ? "✓ Imefikia" : "✕ Haijafikia") : "—";
      status.className = row.scored ? (passed ? "status-pass" : "status-fail") : "";
      const points = document.createElement("td");
      points.textContent = row.scored ? (passed ? "10 / 10" : "0 / 10") : "—";
      tr.append(name, result, threshold, status, points);
      body.append(tr);
    });
    resultsSection.hidden = false;
    resultsSection.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  fields.forEach((field) => {
    field.addEventListener("input", () => {
      if (field.getAttribute("aria-invalid") === "true") validateField(field);
      summary.textContent = "";
    });
    field.addEventListener("blur", () => {
      if (field.value.trim()) validateField(field);
    });
  });

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const valid = fields.map(validateField).every(Boolean);
    if (!valid) {
      summary.textContent = "Tafadhali rekebisha sehemu zilizo na hitilafu kabla ya kuendelea.";
      form.querySelector('[aria-invalid="true"]')?.focus();
      return;
    }
    summary.textContent = "";
    const input = readForm();
    const ratios = calculate(input);
    const scoring = scoreRatios(ratios);
    latestAnalysis = {
      company: input.company,
      period: input.period,
      inputs: input,
      ratios,
      score: scoring.score,
      verdict: scoring.verdict
    };
    render(input, ratios, scoring);
  });

  document.getElementById("sample-button").addEventListener("click", () => {
    const sample = {
      company: "Kampuni ya Mfano",
      period: "Q3 2026",
      sharePrice: "1200",
      shares: "1000000",
      revenueCurrent: "2400000000",
      revenuePrevious: "2100000000",
      profitCurrent: "360000000",
      profitPrevious: "300000000",
      assets: "2800000000",
      liabilities: "900000000",
      equity: "1900000000",
      currentAssets: "1100000000",
      currentLiabilities: "600000000",
      operatingCashFlow: "420000000",
      dividend: "60"
    };
    Object.entries(sample).forEach(([name, value]) => {
      form.elements[name].value = value;
      setFieldError(form.elements[name], "");
    });
    summary.textContent = "Data za mfano zimejazwa. Zimebuniwa kwa mafunzo tu.";
  });

  form.addEventListener("reset", () => {
    window.setTimeout(() => {
      fields.forEach((field) => setFieldError(field, ""));
      summary.textContent = "";
      latestAnalysis = null;
      resultsSection.hidden = true;
    }, 0);
  });

  document.getElementById("save-button").addEventListener("click", async (event) => {
    if (!latestAnalysis) return;
    const button = event.currentTarget;
    const status = document.getElementById("save-status");
    const client = window.mchambuziSupabase;
    if (!client) {
      status.textContent = window.mchambuziSupabaseError || "Hifadhidata haipatikani kwa sasa.";
      return;
    }

    button.disabled = true;
    status.textContent = "Inahifadhi uchambuzi kwenye akaunti yako...";
    try {
      const { data: sessionData, error: sessionError } = await client.auth.getSession();
      if (sessionError) throw sessionError;
      if (!sessionData.session) {
        status.textContent = "Ingia kwenye akaunti yako ili kuhifadhi uchambuzi.";
        return;
      }
      const { error } = await client.from("analyses").insert({
        user_id: sessionData.session.user.id,
        company_name: latestAnalysis.company,
        period: latestAnalysis.period,
        inputs: latestAnalysis.inputs,
        ratios: latestAnalysis.ratios,
        score: latestAnalysis.score,
        verdict: latestAnalysis.verdict
      });
      if (error) throw error;
      status.textContent = "Uchambuzi umehifadhiwa kwenye akaunti yako.";
      button.textContent = "✓ Imehifadhiwa";
      window.setTimeout(() => {
        button.textContent = "Hifadhi uchambuzi";
        button.disabled = false;
      }, 1800);
    } catch (error) {
      status.textContent = "Uchambuzi haukuhifadhiwa. Kagua muunganisho na usanidi wa hifadhidata kisha ujaribu tena.";
      console.error("Imeshindikana kuhifadhi uchambuzi kwenye Supabase.", error);
    } finally {
      if (button.textContent !== "✓ Imehifadhiwa") button.disabled = false;
    }
  });
})();
