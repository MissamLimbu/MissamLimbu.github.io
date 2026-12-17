const field = id => document.getElementById(id);
const money = value => value.toLocaleString("en-AU", {
  style: "currency", currency: "AUD", maximumFractionDigits: 0
});
const annualSales = 2400000;
const channels = {
  google: {
    name: "Google Ads", spend: 4000, sales: 40, value: 12000, cpc: 5, order: 250,
    action: "Separate branded searches from generic standing desk queries. A returning shopper searching for Deskline may have bought anyway."
  },
  meta: {
    name: "Meta Ads", spend: 3000, sales: 30, value: 7500, cpc: 2.5, order: 250,
    action: "Compare new customers with shoppers who have seen the ads before. Check whether the ads reach new customers as the budget rises."
  },
  linkedin: {
    name: "LinkedIn Ads", spend: 2500, sales: 3, value: 10500, cpc: 25, order: 3500,
    action: "Check office furniture orders against signed contracts. One large order can distort the return from a small B2B sample."
  },
  tiktok: {
    name: "TikTok Ads", spend: 2000, sales: 18, cpc: 2, order: 250,
    action: "Match TikTok conversions to checkout records. If some were enquiries, counting each as a sale overstates the return."
  },
  openai: {
    name: "OpenAI Ads", cpc: 2.25, order: 250,
    action: "Treat this as a planning scenario only. There is no OpenAI Ads reporting connection in the Health Check to validate these assumptions."
  }
};

function forecast(channel, connected, budget, rate, annualSales) {
  const roas = connected
    ? (channel.value ?? channel.sales * channel.order) / channel.spend
    : rate / 100 * channel.order / channel.cpc;
  const lift = Math.min(annualSales, budget * roas * 12);
  return { roas, lift, growth: lift / annualSales * 100 };
}

function addRow(table, values) {
  const row = table.insertRow();
  for (const value of values) row.insertCell().textContent = value;
}

field("source-code").textContent = forecast.toString();
for (const channel of Object.values(channels)) {
  if (!channel.spend) continue;
  const value = channel.value ?? channel.sales * channel.order;
  addRow(field("comparison"), [
    channel.name, money(channel.spend), money(value) + (channel.value ? "" : " est."), (value / channel.spend).toFixed(2) + "×"
  ]);
}

function updateForecast() {
  const channel = channels[field("channel").value];
  const connected = Boolean(channel.spend) && document.querySelector('[name="source"]:checked').value === "account";
  const budget = Number(field("budget").value);
  const rate = Number(field("rate").value);
  const {roas, lift, growth} = forecast(channel, connected, budget, rate, annualSales);
  const capped = budget * roas * 12 > annualSales;
  const percent = "+" + growth.toFixed(1) + "%";
  const multiple = roas.toFixed(2) + "×";
  const mode = connected ? "Sample account" : "Planning estimate";
  const total = money(annualSales + lift);

  field("sources").hidden = !channel.spend;
  field("experimental").hidden = Boolean(channel.spend);
  field("plan").hidden = connected;
  field("account").hidden = !connected;
  field("spend").value = money(budget);
  field("percent").value = rate + "%";

  let evidence;
  if (connected) {
    const value = channel.value ?? channel.sales * channel.order;
    field("cost").textContent = money(channel.spend);
    field("conversions").textContent = channel.sales;
    field("value-label").textContent = channel.value ? "Reported value" : "Estimated value";
    field("value").textContent = money(value);
    field("account-note").textContent = channel.value
      ? "The account supplies a conversion value. I use that figure directly."
      : "The account supplies a count only. I apply the retailer’s $250 average sale to each conversion.";
    evidence = channel.name + " recorded " + channel.sales + " conversions on " + money(channel.spend) +
      " of spend. " + (channel.value ? "Reported sales value was " : "At $250 each, estimated sales value was ") + money(value) + ".";
  } else {
    const cost = "$" + channel.cpc.toFixed(2);
    field("assumptions").textContent = "Assume " + cost + " per click and " + money(channel.order) +
      (channel.order > 250 ? " per B2B order." : " per order.");
    evidence = "The " + channel.name + " plan assumes " + cost + " per click, " + rate +
      "% of clicks leading to sales and " + money(channel.order) + " per sale.";
  }

  field("basis").textContent = channel.name + " · " + mode;
  field("revenue").textContent = total;
  field("growth").textContent = percent + " growth · " + money(lift) + " extra";
  const calculation = money(budget) + " × " + multiple + " return × 12 months" +
    (capped ? " exceeds the limit. Growth is capped at " : " ≈ ") + money(lift) + ".";
  field("calculation").textContent = calculation;
  field("trace").textContent = calculation + " " + money(annualSales) + " + " + money(lift) + " = " + total;
  field("bars").replaceChildren(...Array.from({length: 12}, (_, i) => {
    const bar = document.createElement("span");
    bar.style.height = ((i + 1) / 12 * lift / Math.max(240000, lift) * 100) + "%";
    bar.title = "Month " + (i + 1) + " · " + money(lift * (i + 1) / 12) + " extra revenue";
    return bar;
  }));

  const finding = capped ? "The forecast hits its growth limit" :
    roas <= 1 ? "Ad spend would absorb the projected sales" :
    !channel.spend ? "An experimental budget, with no account history" :
    connected && !channel.value ? "TikTok reports the count. What was each sale worth?" :
    channel.name + " · " + multiple + (connected ? " sample return" : " estimated return");
  const caution = capped ? "Check the conversion rate and order value before using this scenario. " :
    roas <= 1 ? "Review the cost per click before adding spend. " : "";
  const action = caution + channel.action;
  field("finding").textContent = finding;
  field("analysis").textContent = evidence + " The extra " + money(budget) +
    " a month could add " + money(lift) + " in a year. " + action;
  field("scenario").textContent = channel.name + " / " + mode + " / " + money(budget) + " extra per month";
  field("summary").textContent = "At the selected budget, Deskline’s annual revenue could move from " +
    money(annualSales) + " to " + total + " (" + percent + "). The projection assumes existing sales continue.";
  field("recommendation").textContent = action;
  field("channel-evidence").textContent = evidence + " This implies a " + multiple +
    " return before any growth cap. " + (connected ? "The highlighted row supplies the baseline." :
    "The sample accounts below provide context only. The estimate uses the selected assumptions.");
  for (const row of field("comparison").rows) {
    row.classList.toggle("selected", connected && row.cells[0].textContent === channel.name);
  }
  field("annual").textContent = calculation + " Annual extra spend is " + money(budget * 12) + ".";
  field("projection").replaceChildren();
  for (const month of [3, 6, 9, 12]) {
    addRow(field("projection"), ["Month " + month, money(budget * month), money(lift * month / 12)]);
  }
  field("test-plan").textContent = "Months 2 and 3. " + (!channel.spend ?
    "Keep OpenAI Ads as a planning exercise. Revisit the allocation when account reporting is supported." :
    roas <= 1 || capped ? "Recheck the " + channel.name + " assumptions against completed sales before approving a budget increase." :
    "Test the " + money(budget) + " monthly increase on " + channel.name +
    " only if margins allow. Compare additional order value against the " + multiple + " return used in this plan.");
}

function openReport() {
  if (location.hash === "#report") field("report").open = true;
}
for (const link of document.querySelectorAll("[data-report]")) {
  link.addEventListener("click", () => { field("report").open = true; });
}
let wasOpen;
window.addEventListener("beforeprint", () => {
  wasOpen = field("report").open;
  field("report").open = true;
});
window.addEventListener("afterprint", () => { field("report").open = wasOpen; });
field("print").addEventListener("click", () => window.print());
document.querySelector(".controls").addEventListener("input", updateForecast);
window.addEventListener("pageshow", updateForecast);
window.addEventListener("hashchange", openReport);
openReport();
updateForecast();
