// ===================== 1. DARK MODE BUTTON =====================
const themeButton = document.getElementById("themeButton");

// start with the same mode the visitor's device uses
let isDark = window.matchMedia("(prefers-color-scheme: dark)").matches;

function applyTheme() {
  if (isDark) {
    document.documentElement.setAttribute("data-theme", "dark");
    themeButton.textContent = "Light mode";
  } else {
    document.documentElement.setAttribute("data-theme", "light");
    themeButton.textContent = "Dark mode";
  }
}

themeButton.addEventListener("click", function () {
  isDark = !isDark;   // switch between true and false
  applyTheme();
});
applyTheme();


// ===================== 2. THE PREPAID METER =====================
const unitsText = document.getElementById("units");
const tokenText = document.getElementById("token");
const statusText = document.getElementById("status");
const screen = document.getElementById("screen");
const loadButton = document.getElementById("loadButton");
const tokenForm = document.getElementById("tokenForm");
const panelMeter = document.getElementById("panelMeter");

let credit = 12;          // kWh left on the meter
let tokenUnits = 0;       // kWh waiting to be entered
let acceptedTime = 0;     // when the last token was accepted
let spinTimer;            // used for the number-scramble effect
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// Makes a random 20-digit number in groups of 4, like "1234 5678 9012 3456 7890"
function makeToken() {
  let token = "";
  for (let i = 0; i < 20; i++) {
    if (i > 0 && i % 4 === 0) {
      token = token + " ";
    }
    token = token + Math.floor(Math.random() * 10);
  }
  return token;
}

// Updates the meter screen to match the numbers above
function updateMeter() {
  unitsText.textContent = credit.toFixed(1) + " kWh";

  if (credit < 5) {
    screen.classList.add("low");      // turns the screen red
  } else {
    screen.classList.remove("low");
  }

  if (tokenUnits > 0) {
    statusText.textContent = "TOKEN READY: " + tokenUnits.toFixed(1) + " kWh";
  } else if (Date.now() - acceptedTime < 3000) {
    statusText.textContent = "TOKEN ACCEPTED";
  } else if (credit <= 0) {
    statusText.textContent = "NO CREDIT: ENTER TOKEN";
  } else if (credit < 5) {
    statusText.textContent = "LOW CREDIT";
  } else {
    statusText.textContent = "METER RUNNING";
  }
}

// Every half a second the meter uses 0.1 kWh (sped up for the demo)
setInterval(function () {
  if (panelMeter.hidden) {
    return;   // only use up credit while the meter is on screen
  }
  credit = credit - 0.1;
  if (credit < 0) {
    credit = 0;
  }
  updateMeter();
}, 500);

// "Generate token" button
tokenForm.addEventListener("submit", function (event) {
  event.preventDefault();   // stops the page from reloading

  const amount = Number(document.getElementById("amount").value);
  const rate = Number(document.getElementById("rate").value);

  if (amount <= 0 || rate <= 0) {
    tokenText.textContent = "Enter an amount and rate";
    return;
  }

  tokenUnits = amount / rate;           // for example $20 / $0.10 = 200 kWh
  const realToken = makeToken();
  loadButton.disabled = false;

  if (reduceMotion) {
    tokenText.textContent = realToken;
  } else {
    // show random numbers for a moment, then the real token
    let spins = 0;
    clearInterval(spinTimer);
    spinTimer = setInterval(function () {
      tokenText.textContent = makeToken();
      spins = spins + 1;
      if (spins > 12) {
        clearInterval(spinTimer);
        tokenText.textContent = realToken;
      }
    }, 50);
  }
  updateMeter();
});

// "Enter token on meter" button
loadButton.addEventListener("click", function () {
  clearInterval(spinTimer);
  credit = credit + tokenUnits;
  tokenUnits = 0;
  acceptedTime = Date.now();
  loadButton.disabled = true;
  tokenText.textContent = "---- ---- ---- ---- ----";
  screen.classList.add("flash");   // green flash on the meter screen
  setTimeout(function () {
    screen.classList.remove("flash");
  }, 800);
  updateMeter();
});
updateMeter();


// ===================== 3. SKILL BUTTONS =====================
// Each skill has a short note. Add or change skills here.
const skills = {
  "SQL": "Supported SQL system integration and maintenance during my internship, and worked with the databases behind prepaid metering.",
  "Advanced Excel": "Used for reports and tracking on system issues, testing outcomes and customer feedback.",
  "Power BI (Basic)": "Basic level. I’m building it up through my Data Analysis certificate and my diploma.",
  "Python (Basic)": "Basic level. I’m learning more in my Programmer-Analyst diploma at LaSalle College.",
  "System Integration": "Configured and integrated smart prepaid meter systems with their billing and payment software.",
  "Database Management": "Maintained SQL systems and kept them running alongside the metering software.",
  "Troubleshooting": "Diagnosed meter, payment and software problems for customers and fixed them quickly.",
  "Requirements Gathering": "Covered in my Business Analysis certificate and used when working with R&D and customers on improvements.",
  "Process Improvement": "Monitored system performance and pointed out where it could be better, then worked with other teams on changes.",
  "Documentation": "Documented system processes, workflows, issues and testing results.",
  "Microsoft Office Suite": "Daily use for reports, scheduling and administrative work.",
  "Problem-Solving": "Resolved customer and technical issues as head of the support team.",
  "Leadership": "Managed the System Integration and Customer Support team.",
  "Teamwork": "Worked with R&D and other teams to roll out system improvements.",
  "Communication": "Explained technical problems to customers and wrote reports for colleagues."
};

const chipsBox = document.getElementById("chips");
const detailBox = document.getElementById("detail");
const jobs = document.querySelectorAll(".job");

// Runs when a skill button is clicked
function showSkill(name, button) {
  const wasSelected = button.getAttribute("aria-pressed") === "true";

  // first, reset every skill button and every job
  const allChips = chipsBox.querySelectorAll(".chip");
  for (let i = 0; i < allChips.length; i++) {
    allChips[i].setAttribute("aria-pressed", "false");
  }
  for (let i = 0; i < jobs.length; i++) {
    jobs[i].classList.remove("dim");
  }

  // clicking the same skill again just resets everything
  if (wasSelected) {
    detailBox.textContent = "Pick a skill above.";
    return;
  }

  button.setAttribute("aria-pressed", "true");
  detailBox.textContent = skills[name];

  // count the jobs that used this skill
  let matches = 0;
  for (let i = 0; i < jobs.length; i++) {
    if (jobs[i].getAttribute("data-skills").includes(name)) {
      matches = matches + 1;
    }
  }

  // fade the jobs that did not use it (only if at least one job did)
  if (matches > 0) {
    for (let i = 0; i < jobs.length; i++) {
      if (!jobs[i].getAttribute("data-skills").includes(name)) {
        jobs[i].classList.add("dim");
      }
    }
  }
}

// Make one button for every skill
let chipNumber = 0;   // used to make the buttons pop in one after another
for (const name in skills) {
  const button = document.createElement("button");
  button.style.setProperty("--i", (chipNumber * 0.05) + "s");
  chipNumber = chipNumber + 1;
  button.type = "button";
  button.className = "chip";
  button.textContent = name;
  button.setAttribute("aria-pressed", "false");
  button.addEventListener("click", function () {
    showSkill(name, button);
  });
  chipsBox.appendChild(button);
}


// ===================== 4. SQL DEMO =====================
// A made-up table. Each line is one row.
const meters = [
  { id: "M-1001", customer: "A. Bello",   area: "Ikeja", credit_kwh: 42.5, last_payment: "2026-12-10" },
  { id: "M-1002", customer: "C. Okafor",  area: "Lekki", credit_kwh: 3.2,  last_payment: "2026-11-18" },
  { id: "M-1003", customer: "D. Musa",    area: "Yaba",  credit_kwh: 18.9, last_payment: "2026-12-02" },
  { id: "M-1004", customer: "E. Adeyemi", area: "Ikeja", credit_kwh: 7.8,  last_payment: "2026-10-29" },
  { id: "M-1005", customer: "F. Nwosu",   area: "Lekki", credit_kwh: 55.0, last_payment: "2026-12-14" },
  { id: "M-1006", customer: "G. Lawal",   area: "Yaba",  credit_kwh: 0.6,  last_payment: "2026-11-05" },
  { id: "M-1007", customer: "H. Eze",     area: "Ikeja", credit_kwh: 26.4, last_payment: "2026-12-08" },
  { id: "M-1008", customer: "I. Yusuf",   area: "Lekki", credit_kwh: 9.1,  last_payment: "2026-11-27" }
];

// Each question has a name, the SQL text to show, and a function that works out the result
const questions = [
  {
    label: "All meters",
    sql: "SELECT *\nFROM meters;",
    getRows: function () {
      return meters;
    }
  },
  {
    label: "Low credit",
    sql: "SELECT id, customer, credit_kwh\nFROM meters\nWHERE credit_kwh < 10\nORDER BY credit_kwh;",
    getRows: function () {
      const rows = [];
      for (let i = 0; i < meters.length; i++) {
        if (meters[i].credit_kwh < 10) {
          rows.push({ id: meters[i].id, customer: meters[i].customer, credit_kwh: meters[i].credit_kwh });
        }
      }
      rows.sort(function (a, b) { return a.credit_kwh - b.credit_kwh; });
      return rows;
    }
  },
  {
    label: "No payment this month",
    sql: "SELECT id, customer, last_payment\nFROM meters\nWHERE last_payment < '2026-12-01'\nORDER BY last_payment;",
    getRows: function () {
      const rows = [];
      for (let i = 0; i < meters.length; i++) {
        if (meters[i].last_payment < "2026-12-01") {
          rows.push({ id: meters[i].id, customer: meters[i].customer, last_payment: meters[i].last_payment });
        }
      }
      rows.sort(function (a, b) { return a.last_payment < b.last_payment ? -1 : 1; });
      return rows;
    }
  },
  {
    label: "Credit by area",
    sql: "SELECT area, COUNT(*) AS meters,\n       SUM(credit_kwh) AS total_kwh\nFROM meters\nGROUP BY area;",
    getRows: function () {
      const groups = {};   // one entry per area
      for (let i = 0; i < meters.length; i++) {
        const area = meters[i].area;
        if (!groups[area]) {
          groups[area] = { area: area, meters: 0, total_kwh: 0 };
        }
        groups[area].meters = groups[area].meters + 1;
        groups[area].total_kwh = groups[area].total_kwh + meters[i].credit_kwh;
      }
      const rows = [];
      for (const area in groups) {
        groups[area].total_kwh = Math.round(groups[area].total_kwh * 10) / 10;
        rows.push(groups[area]);
      }
      return rows;
    }
  }
];

const sqlButtons = document.getElementById("sqlButtons");
const sqlCode = document.getElementById("sqlCode");
const sqlResult = document.getElementById("sqlResult");

// Shows the SQL text and builds the result table
function showQuestion(question, button) {
  const allButtons = sqlButtons.querySelectorAll(".chip");
  for (let i = 0; i < allButtons.length; i++) {
    allButtons[i].setAttribute("aria-pressed", "false");
  }
  button.setAttribute("aria-pressed", "true");
  sqlCode.textContent = question.sql;

  const rows = question.getRows();
  const columns = Object.keys(rows[0]);   // column names come from the first row
  const table = document.createElement("table");

  // header row
  const headerRow = table.insertRow();
  for (let i = 0; i < columns.length; i++) {
    const th = document.createElement("th");
    th.textContent = columns[i];
    headerRow.appendChild(th);
  }

  // one table row for each result row
  for (let r = 0; r < rows.length; r++) {
    const tableRow = table.insertRow();
    for (let c = 0; c < columns.length; c++) {
      tableRow.insertCell().textContent = rows[r][columns[c]];
    }
  }

  sqlResult.textContent = "";    // clear the old table
  sqlResult.appendChild(table);
}

// Make one button for every question
questions.forEach(function (question) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "chip";
  button.textContent = question.label;
  button.setAttribute("aria-pressed", "false");
  button.addEventListener("click", function () {
    showQuestion(question, button);
  });
  sqlButtons.appendChild(button);
});


// ===================== 5. "PLAY A GAME" TABS =====================
// Two buttons switch between the meter and the SQL demo
const panelSql = document.getElementById("panelSql");
const tabMeter = document.getElementById("tabMeter");
const tabSql = document.getElementById("tabSql");

tabMeter.addEventListener("click", function () {
  panelMeter.hidden = false;
  panelSql.hidden = true;
  tabMeter.setAttribute("aria-pressed", "true");
  tabSql.setAttribute("aria-pressed", "false");
});

tabSql.addEventListener("click", function () {
  panelMeter.hidden = true;
  panelSql.hidden = false;
  tabMeter.setAttribute("aria-pressed", "false");
  tabSql.setAttribute("aria-pressed", "true");
});


// ===================== 6. FADE IN WHEN SCROLLING =====================
// Items with class "reveal" start hidden ("waiting") and appear when they come into view
// make every heading fade in too
const headings = document.querySelectorAll("h2");
for (let i = 0; i < headings.length; i++) {
  headings[i].classList.add("reveal");
}

const revealItems = document.querySelectorAll(".reveal");

if (!reduceMotion && "IntersectionObserver" in window) {
  const observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        entry.target.classList.remove("waiting");
        observer.unobserve(entry.target);   // only animate once
      }
    });
  }, { threshold: 0.15 });

  revealItems.forEach(function (item) {
    item.classList.add("waiting");
    observer.observe(item);
  });
}


// ===================== 7. SCROLL PROGRESS BAR =====================
// The thin bar under the menu grows as you scroll down the page
const progressBar = document.getElementById("progress");

window.addEventListener("scroll", function () {
  const scrollable = document.documentElement.scrollHeight - window.innerHeight;
  let percent = 0;
  if (scrollable > 0) {
    percent = (window.scrollY / scrollable) * 100;
  }
  progressBar.style.width = percent + "%";
});


// ===================== 8. COPY EMAIL BUTTON =====================
// The "Email Naomi" button needs an email app on the visitor's device.
// This button copies the address so it always works.
const copyButton = document.getElementById("copyEmail");
const copyMessage = document.getElementById("copyMessage");

copyButton.addEventListener("click", function () {
  const email = "naomiaikhomu@gmail.com";

  if (navigator.clipboard) {
    navigator.clipboard.writeText(email).then(function () {
      copyMessage.textContent = "Email address copied.";
    }, function () {
      copyMessage.textContent = "Could not copy. Please select the address above.";
    });
  } else {
    copyMessage.textContent = "Could not copy. Please select the address above.";
  }
});
