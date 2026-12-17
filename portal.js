// All figures and commentary are fictional. Each ad row ends with its total spend.
const platforms = { search: "Google Ads", social: "Meta Ads", linkedin: "LinkedIn Ads", tiktok: "TikTok Ads" };
const roles = { marketing: "Marketing manager", finance: "CFO", ceo: "CEO", board: "Board" };
const periods = [
  {
    name: "August", search: [18,20,19,23,4000], social: [8,10,9,13,2400],
    linkedin: [2,3,1,2,920], tiktok: [4,6,5,7,880],
    sessions: 9700, leads: 120, clicks: 2300, impressions: 71000, budget: 9000
  },
  {
    name: "September", search: [20,22,20,26,4400], social: [12,12,10,14,2400],
    linkedin: [3,2,3,2,1000], tiktok: [6,5,7,6,960],
    sessions: 10840, leads: 132, clicks: 2680, impressions: 79500, budget: 9500,
    speed: 3.4, keyword: "oak shelving", position: 12,
    tasks: [["Review search terms", "Removed searches for secondhand shelving."],
      ["Compare audience segments", "Separated returning visitors from new prospects."]],
    suggestion: "Test a dedicated page for oak shelving",
    reason: "Search demand is present, but the store sends customers to a broad furniture category. Test a page with dimensions, finishes and stock information."
  },
  {
    name: "October", search: [22,24,25,29,4500], social: [13,14,15,18,3000],
    linkedin: [3,4,2,3,1140], tiktok: [7,8,6,9,1200],
    sessions: 12360, leads: 148, clicks: 3100, impressions: 82400, budget: 10500,
    speed: 3.1, keyword: "oak shelving", position: 9,
    tasks: [["Launch a landing page test", "Split search traffic between two versions of the enquiry form."],
      ["Rotate prospecting ads", "Introduced two formats and paused the oldest creative."]],
    suggestion: "Test the shorter enquiry form on Google Ads",
    reason: "Search acquisitions improved while spend stayed close to September. Compare qualified leads from both versions before rolling out the new form."
  },
  {
    name: "November", search: [26,32,29,39,5040], social: [16,11,13,10,3500],
    linkedin: [3,4,4,3,1260], tiktok: [7,9,8,10,1360],
    sessions: 13400, leads: 157, clicks: 3420, impressions: 88000, budget: 12000,
    speed: 2.9, keyword: "oak shelving", position: 7,
    tasks: [["Review landing page results", "Compared mobile and desktop enquiry quality and shared the results."],
      ["Audit Meta audiences", "Identified shared audiences across two prospecting campaigns."]],
    suggestion: "Separate overlapping Meta audiences",
    reason: "Meta spend increased while acquisitions fell. Check whether both campaigns are bidding for the same shoppers before increasing spend."
  },
  {
    name: "December", through: 18, search: [34,36,18,3520], social: [12,9,4,2200],
    linkedin: [5,4,2,990], tiktok: [9,11,6,1040],
    sessions: 8840, leads: 105, clicks: 2280, impressions: 57400, budget: 14000,
    speed: 2.6, keyword: "oak shelving", position: 5,
    tasks: [["Publish the oak shelving collection", "Added dimensions, delivery estimates and links from the main storage category."],
      ["Review Meta ad frequency", "Compare repeat impressions and audience overlap before launching a creative test.", true]],
    suggestion: "Test fresh Meta ads without increasing spend",
    reason: "Fewer Meta conversions made each acquisition more expensive. Test a new product video against the current ad using the same audience and budget. Compare cost per acquisition after one week.",
    comparison: {
      name: "November", search: [26,32,16,2960], social: [16,11,6,2310],
      linkedin: [3,4,1,720], tiktok: [7,9,4,800],
      sessions: 7980, leads: 92, clicks: 2060, impressions: 53500, budget: 12000
    }
  }
];

const el = id => document.getElementById(id);
const number = value => value.toLocaleString("en-AU", {maximumFractionDigits: 2});
const money = value => "$" + value.toLocaleString("en-AU", {minimumFractionDigits: Number.isInteger(value) ? 0 : 2, maximumFractionDigits: 2});
const change = (value, previous) => {
  const percent = Math.abs((value / previous - 1) * 100);
  return value === previous ? "steady" : (value > previous ? "up " : "down ") + Number(percent.toFixed(1)) + "%";
};
const node = (tag, text) => {
  const element = document.createElement(tag);
  element.textContent = text;
  return element;
};

function acquisitionCost(channels) {
  let cost = 0;
  let sales = 0;
  for (const row of channels) {
    cost += row.cost;
    sales += row.sales;
  }
  return { cost, sales, cac: sales ? cost / sales : null };
}
el("source-code").textContent = acquisitionCost.toString();

function metrics(period, channel = "all") {
  const keys = channel === "all" ? Object.keys(platforms) : [channel];
  const rows = keys.map(key => ({
    cost: period[key].at(-1),
    sales: period[key].slice(0, -1).reduce((sum, n) => sum + n, 0)
  }));
  const weeks = period.search.slice(0, -1).map((_, i) => keys.reduce((total, key) => total + period[key][i], 0));
  return {weeks, ...acquisitionCost(rows)};
}

function renderChart(period, prior) {
  const key = el("channel").value;
  const now = metrics(period, key);
  const past = metrics(prior, key);
  const ceiling = Math.max(...now.weeks, ...past.weeks);
  el("current").textContent = period.name;
  el("prior").textContent = prior.name;
  el("chart").replaceChildren(...now.weeks.map((value, i) => {
    const group = document.createElement("div");
    const label = ["1 to 7", "8 to 14", period.through ? "15 to 18" : "15 to 21", "22 to end"][i];
    group.setAttribute("role", "img");
    group.setAttribute("aria-label", "Days " + label + ", " + period.name + " " + value + ", " + prior.name + " " + past.weeks[i]);
    for (const n of [value, past.weeks[i]]) {
      const bar = node("span", n);
      bar.style.height = (n / ceiling * 100) + "%";
      group.append(bar);
    }
    group.append(node("small", label));
    return group;
  }));
  el("chart-note").textContent = now.sales + " acquisitions · " + money(now.cost) + " spent · " + money(now.cac) + " each";
  el("trace").textContent = (platforms[key] || "All paid channels") + " · " + money(now.cost) + " ÷ " + now.sales +
    " acquisitions → " + money(now.cac) + " per customer";
}

function renderTasks(period) {
  el("tasks").replaceChildren(...period.tasks.map(([title, detail, active]) => {
    const task = document.createElement("details");
    const summary = node("summary", title);
    summary.append(node("span", active ? "In progress" : "Complete"));
    task.append(summary, node("p", detail));
    return task;
  }));
}

function platformRows(period) {
  const ads = Object.entries(platforms).map(([key, name]) => {
    const data = metrics(period, key);
    return [name, money(data.cost) + " spend", data.sales + " acquisitions", money(data.cac) + " each"];
  });
  return [...ads,
    ["Google Analytics 4", number(period.sessions) + " sessions", period.leads + " qualified leads", (period.leads / period.sessions * 100).toFixed(2) + "% of sessions"],
    ["Search Console", number(period.impressions) + " impressions", number(period.clicks) + " clicks", (period.clicks / period.impressions * 100).toFixed(2) + "% click rate"]
  ];
}

function sourceTable(period) {
  const table = document.createElement("table");
  table.setAttribute("aria-label", "Connected platform metrics");
  for (const [name, ...figures] of platformRows(period)) {
    const row = table.insertRow();
    const heading = node("th", name);
    heading.scope = "row";
    row.append(heading);
    for (const figure of figures) row.insertCell().textContent = figure;
  }
  return table;
}

function roleView(period, prior, role) {
  const now = metrics(period);
  const past = metrics(prior);
  const meta = metrics(period, "social");
  const lastMeta = metrics(prior, "social");
  const budgetShare = Math.round(now.cost / period.budget * 100);
  const paid = ["Paid acquisitions", now.sales, change(now.sales, past.sales)];
  const spend = ["Ad spend", money(now.cost), change(now.cost, past.cost)];
  const cost = ["Cost per acquisition", money(now.cac), change(now.cac, past.cac)];
  const leads = ["Qualified leads", period.leads, change(period.leads, prior.leads)];
  const usage = ["Monthly budget used", budgetShare + "%", "of " + money(period.budget)];
  const metaStory = "Meta moved from " + lastMeta.sales + " to " + meta.sales +
    " acquisitions. Cost per customer went from " + money(lastMeta.cac) + " to " + money(meta.cac) + ".";
  return {
    marketing: {
      tiles: [paid, leads, ["Organic clicks", number(period.clicks), change(period.clicks, prior.clicks)]],
      headline: "Channel performance",
      story: "Paid acquisitions were " + paid[2] + " overall. " + metaStory,
      question: "Which audience or landing page should the team test first?"
    },
    finance: {
      tiles: [spend, cost, usage],
      headline: "Cost and budget",
      story: "Total spend was " + spend[2] + " and acquisition cost was " + cost[2] + ". " + metaStory,
      question: "Can the team run this test within the existing " + money(period.budget) + " budget?"
    },
    ceo: {
      tiles: [paid, leads, cost],
      headline: "Customer growth",
      story: "Paid acquisitions were " + paid[2] + " while qualified leads were " + leads[2] +
        ". These are separate outcomes. Google Ads accounted for " + Math.round(metrics(period, "search").sales / now.sales * 100) + "% of paid acquisitions.",
      question: "Will this change bring in more customers without raising acquisition cost?"
    },
    board: {
      tiles: [usage, spend, paid],
      headline: "Budget oversight",
      story: "The team used " + budgetShare + "% of the monthly allocation" +
        (period.through ? " in the first " + period.through + " days" : " by month end") +
        ". " + money(period.budget - now.cost) + " remained. Paid acquisitions were " + paid[2] + ".",
      question: "What evidence will the team bring back before committing more budget?"
    }
  }[role];
}

const decisions = new Map();
let generated = false;
const selected = () => periods[Number(el("month").value)];
const decisionKey = () => selected().name + "/" + selected().suggestion;
const dateLabel = period => period.through ? "1 to " + period.through + " " + period.name + " 2026" : period.name + " 2026";

function showDecision() {
  const record = decisions.get(decisionKey());
  const choice = record?.choice;
  for (const button of document.querySelectorAll(".choices button")) {
    button.setAttribute("aria-pressed", String(button.textContent === choice));
  }
  el("handoff").hidden = !record;
  if (record) {
    el("request").textContent = record.role + " · " + dateLabel(selected());
    el("request-action").textContent = selected().suggestion;
    el("request-status").textContent = {Approve: "Approved · Ready for the team", "On hold": "On hold · Awaiting approval", Reject: "Rejected · No work requested"}[choice];
  }
  el("response").textContent = {
    Approve: "Demo approval recorded. The team would review and implement the change.",
    "On hold": "Demo decision recorded. WebOracle would wait for your approval.",
    Reject: "Demo decision recorded. WebOracle would see that you declined this recommendation."
  }[choice] || "Awaiting your decision";
}

function buildReport(period, prior) {
  const report = el("monthly-report");
  const now = metrics(period);
  const past = metrics(prior);
  report.replaceChildren(
    node("h2", "Orbit & Pine / " + dateLabel(period)),
    node("p", "Fictional sample · " + (period.through ? "Interim report · Compared with 1 to 18 November" : "Completed report · Compared with " + prior.name)),
    node("h3", "01 / Performance outcomes"),
    node("p", "Paid channels recorded " + now.sales + " acquisitions on " + money(now.cost) + " of spend. Cost per acquisition was " +
      money(now.cac) + ", " + change(now.cac, past.cac) + " from " + money(past.cac) + ". GA4 recorded " + period.leads + " qualified leads."),
    node("h3", "02 / Organic visibility"),
    node("p", "Search Console recorded " + number(period.clicks) + " clicks from " + number(period.impressions) +
      " impressions. The query “" + period.keyword + "” ranked at position " + period.position + "."),
    node("h3", "03 / Technical SEO health"),
    node("p", "The oak shelving page is indexed. The main image took " + period.speed + " seconds to appear in the mobile performance test."),
    node("h3", "04 / Delivery"),
    ...period.tasks.map(([title, detail, active]) => node("p", (active ? "In progress" : "Complete") + " · " + title + ". " + detail)),
    node("h3", "05 / Channel detail"), sourceTable(period)
  );
}

function showReport(period, prior) {
  const ready = !period.through || generated;
  el("generate").hidden = ready;
  el("report-output").hidden = !ready;
  el("report-title").textContent = period.through ? "Interim report" : "Completed monthly report";
  el("report-description").textContent = period.through
    ? "Get the first 18 days of December now. The final report will cover the full month."
    : "This saved report covers all of " + period.name + ".";
  el("report-status").textContent = ready ? "Ready to view and download · " + dateLabel(period) : "";
  if (ready) buildReport(period, prior);
}

function updateDashboard() {
  const period = selected();
  const prior = period.comparison || periods[Number(el("month").value) - 1];
  const role = el("role").value;
  const view = roleView(period, prior, role);
  el("coverage").textContent = period.through
    ? "Month in progress · 1 to 18 December compared with 1 to 18 November"
    : "Completed month · " + period.name + " compared with " + prior.name;
  el("kpis").replaceChildren(...view.tiles.map(([label, value, note]) => {
    const tile = document.createElement("div");
    tile.append(node("span", label), node("strong", value), node("small", note));
    return tile;
  }));
  el("role-title").textContent = view.headline;
  el("analysis").textContent = view.story;
  renderChart(period, prior);
  el("sources").replaceChildren(sourceTable(period));
  renderTasks(period);
  el("advice-role").textContent = "AI analysis / " + roles[role];
  el("suggestion").textContent = period.suggestion;
  el("evidence").textContent = view.story;
  el("reason").textContent = period.reason;
  el("next-step").textContent = view.question;
  showDecision();
  showReport(period, prior);
}

function showView(id) {
  for (const button of document.querySelectorAll(".views button")) {
    const panel = button.getAttribute("aria-controls");
    el(panel).hidden = panel !== id;
    button.setAttribute("aria-pressed", String(panel === id));
  }
}
for (const button of document.querySelectorAll(".views button, [data-view]")) {
  button.addEventListener("click", () => {
    const id = button.dataset.view || button.getAttribute("aria-controls");
    showView(id);
    if (button.dataset.view) {
      document.querySelector(".views [aria-pressed=true]").focus({preventScroll:true});
      document.querySelector(".views").scrollIntoView({block:"start"});
    }
  });
}
for (const button of document.querySelectorAll(".choices button")) {
  button.addEventListener("click", () => {
    decisions.set(decisionKey(), {choice: button.textContent, role: roles[el("role").value]});
    showDecision();
  });
}
el("generate").addEventListener("click", () => {
  generated = true;
  updateDashboard();
  el("download").focus({preventScroll:true});
});
el("download").addEventListener("click", () => {
  const report = el("monthly-report").innerHTML;
  const html = '<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Orbit &amp; Pine | Sample report</title>' +
    '<style>body{font:1rem/1.6 system-ui;color:#17202f;max-width:800px;margin:5% auto;padding:0 5%}h3{margin-top:2em}table{width:100%;text-align:left;border-collapse:collapse}th,td{padding:10px;border-bottom:1px solid #ccc}@media(max-width:620px){th,td{display:block;padding:4px;border:0}th{margin-top:16px}}</style><body>' +
    report + '</body></html>';
  const link = document.createElement("a");
  link.href = URL.createObjectURL(new Blob([html], {type:"text/html;charset=utf-8"}));
  link.download = "Orbit and Pine " + dateLabel(selected()) + ".html";
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 30000);
});
document.querySelector(".dashboard").addEventListener("change", updateDashboard);
window.addEventListener("pageshow", updateDashboard);
updateDashboard();
