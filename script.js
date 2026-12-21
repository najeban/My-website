let lang = "en";
try {
  if (localStorage.getItem("language") === "fr") {
    lang = "fr";
  }
} catch (error) {
}

const words = {
  running: ["METER RUNNING", "COMPTEUR EN MARCHE"],
  low: ["LOW CREDIT", "CRÉDIT FAIBLE"],
  none: ["NO CREDIT: ENTER TOKEN", "AUCUN CRÉDIT : ENTREZ UN JETON"],
  ready: ["TOKEN READY: ", "JETON PRÊT : "],
  accepted: ["TOKEN ACCEPTED", "JETON ACCEPTÉ"],
  needAmount: ["Enter an amount and rate", "Entrez un montant et un tarif"],
  pick: ["Pick a skill above.", "Choisissez une compétence ci-dessus."],
  sqlPick: ["Pick a question above.", "Choisissez une question ci-dessus."],
  copied: ["Email address copied.", "Adresse courriel copiée."],
  copyFail: ["Could not copy. Please select the address above.", "Copie impossible. Veuillez sélectionner l’adresse ci-dessus."],
  animOn: ["Animations: on", "Animations : oui"],
  animOff: ["Animations: off", "Animations : non"],
  darkBtn: ["Dark mode", "Mode sombre"],
  lightBtn: ["Light mode", "Mode clair"]
};

function say(key) {
  if (lang === "fr") {
    return words[key][1];
  }
  return words[key][0];
}

const motionButton = document.getElementById("motionButton");

let animationsOn = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;

let savedChoice = null;
try {
  savedChoice = localStorage.getItem("animations");
} catch (error) {
}
if (savedChoice === "on") {
  animationsOn = true;
} else if (savedChoice === "off") {
  animationsOn = false;
}

function applyMotion() {
  if (animationsOn) {
    document.documentElement.classList.add("animate");
    motionButton.textContent = say("animOn");
  } else {
    document.documentElement.classList.remove("animate");
    motionButton.textContent = say("animOff");
  }
}

motionButton.addEventListener("click", function () {
  animationsOn = !animationsOn;
  applyMotion();
  try {
    localStorage.setItem("animations", animationsOn ? "on" : "off");
  } catch (error) {
  }
});
applyMotion();

const themeButton = document.getElementById("themeButton");

let isDark = window.matchMedia("(prefers-color-scheme: dark)").matches;

function applyTheme() {
  if (isDark) {
    document.documentElement.setAttribute("data-theme", "dark");
    themeButton.textContent = say("lightBtn");
  } else {
    document.documentElement.setAttribute("data-theme", "light");
    themeButton.textContent = say("darkBtn");
  }
}

themeButton.addEventListener("click", function () {
  isDark = !isDark;
  applyTheme();
});
applyTheme();

const unitsText = document.getElementById("units");
const tokenText = document.getElementById("token");
const statusText = document.getElementById("status");
const screen = document.getElementById("screen");
const loadButton = document.getElementById("loadButton");
const tokenForm = document.getElementById("tokenForm");
const panelMeter = document.getElementById("panelMeter");

let credit = 12;
let tokenUnits = 0;
let acceptedTime = 0;
let spinTimer;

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

function updateMeter() {
  unitsText.textContent = credit.toFixed(1) + " kWh";

  if (credit < 5) {
    screen.classList.add("low");
  } else {
    screen.classList.remove("low");
  }

  if (tokenUnits > 0) {
    statusText.textContent = say("ready") + tokenUnits.toFixed(1) + " kWh";
  } else if (Date.now() - acceptedTime < 3000) {
    statusText.textContent = say("accepted");
  } else if (credit <= 0) {
    statusText.textContent = say("none");
  } else if (credit < 5) {
    statusText.textContent = say("low");
  } else {
    statusText.textContent = say("running");
  }
}

setInterval(function () {
  if (panelMeter.hidden) {
    return;
  }
  credit = credit - 0.1;
  if (credit < 0) {
    credit = 0;
  }
  updateMeter();
}, 500);

tokenForm.addEventListener("submit", function (event) {
  event.preventDefault();

  const amount = Number(document.getElementById("amount").value);
  const rate = Number(document.getElementById("rate").value);

  if (amount <= 0 || rate <= 0) {
    tokenText.textContent = say("needAmount");
    return;
  }

  tokenUnits = amount / rate;
  const realToken = makeToken();
  loadButton.disabled = false;

  if (!animationsOn) {
    tokenText.textContent = realToken;
  } else {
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

loadButton.addEventListener("click", function () {
  clearInterval(spinTimer);
  credit = credit + tokenUnits;
  tokenUnits = 0;
  acceptedTime = Date.now();
  loadButton.disabled = true;
  tokenText.textContent = "---- ---- ---- ---- ----";
  screen.classList.add("flash");
  setTimeout(function () {
    screen.classList.remove("flash");
  }, 800);
  updateMeter();
});
updateMeter();

const skills = {
  "HTML": "Built this website and my study flashcard website with HTML: pages, sections, forms and buttons.",
  "CSS": "Styled this site with CSS: Flexbox and Grid layouts, layouts that adapt to phones and tablets, animations, dark mode and a print version.",
  "JavaScript": "Wrote the interactive parts of this site in plain JavaScript: the meter demo, SQL demo, skill filter, scroll animations and theme buttons.",
  "GitHub": "Host this website with GitHub Pages and keep the project files in a GitHub repository.",
  "Data Analysis": "Completed a Data Analysis certificate (Udemy, 2024) and wrote reports on system issues, test results and customer feedback.",
  "Business Analysis": "Completed a Business Analysis certificate (Coursera, 2024).",
  "Testing and Validation": "Tested new applications and updates with the R&D team before deployment, and ran testing and validation procedures during my internship.",
  "SQL": "Supported SQL system integration and maintenance during my internship, worked with the databases behind prepaid metering, and built the SQL demo on this site.",
  "Advanced Excel": "Used for reports and tracking on system issues, testing outcomes and customer feedback.",
  "Power BI (Basic)": "Basic level.",
  "Python (Basic)": "Basic level.",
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

function showSkill(name, button) {
  const wasSelected = button.getAttribute("aria-pressed") === "true";

  const allChips = chipsBox.querySelectorAll(".chip");
  for (let i = 0; i < allChips.length; i++) {
    allChips[i].setAttribute("aria-pressed", "false");
  }
  for (let i = 0; i < jobs.length; i++) {
    jobs[i].classList.remove("dim");
  }

  if (wasSelected) {
    detailBox.textContent = say("pick");
    return;
  }

  button.setAttribute("aria-pressed", "true");
  detailBox.textContent = skillText(name);

  let matches = 0;
  for (let i = 0; i < jobs.length; i++) {
    if (jobs[i].getAttribute("data-skills").includes(name)) {
      matches = matches + 1;
    }
  }

  if (matches > 0) {
    for (let i = 0; i < jobs.length; i++) {
      if (!jobs[i].getAttribute("data-skills").includes(name)) {
        jobs[i].classList.add("dim");
      }
    }
  }
}

const skillsFr = {
  "HTML": "J’ai conçu ce site et mon site de cartes mémoire avec HTML : pages, sections, formulaires et boutons.",
  "CSS": "J’ai stylisé ce site avec CSS : mises en page Flexbox et Grid, affichage adapté aux téléphones et aux tablettes, animations, mode sombre et version imprimable.",
  "JavaScript": "J’ai écrit les parties interactives de ce site en JavaScript pur : la démo du compteur, la démo SQL, le filtre de compétences, les animations de défilement et les boutons de thème.",
  "GitHub": "J’héberge ce site avec GitHub Pages et je garde les fichiers du projet dans un dépôt GitHub.",
  "Data Analysis": "J’ai obtenu un certificat en analyse de données (Udemy, 2024) et rédigé des rapports sur les problèmes de système, les résultats de tests et les commentaires des clients.",
  "Business Analysis": "J’ai obtenu un certificat en analyse d’affaires (Coursera, 2024).",
  "Testing and Validation": "J’ai testé de nouvelles applications et des mises à jour avec l’équipe de R-D avant le déploiement, et exécuté des procédures de test et de validation durant mon stage.",
  "SQL": "J’ai soutenu l’intégration et la maintenance de systèmes SQL durant mon stage, travaillé avec les bases de données des compteurs prépayés et conçu la démo SQL de ce site.",
  "Advanced Excel": "Utilisé pour les rapports et le suivi des problèmes de système, des résultats de tests et des commentaires des clients.",
  "Power BI (Basic)": "Notions de base.",
  "Python (Basic)": "Notions de base.",
  "System Integration": "J’ai configuré et intégré des systèmes de compteurs intelligents prépayés avec leurs logiciels de facturation et de paiement.",
  "Database Management": "J’ai assuré la maintenance de systèmes SQL et leur bon fonctionnement avec les logiciels de compteurs.",
  "Troubleshooting": "J’ai diagnostiqué et corrigé rapidement des problèmes de compteurs, de paiement et de logiciels pour les clients.",
  "Requirements Gathering": "Couvert dans mon certificat en analyse d’affaires et utilisé avec la R-D et les clients pour planifier des améliorations.",
  "Process Improvement": "J’ai suivi le rendement des systèmes, signalé les points à améliorer, puis travaillé avec d’autres équipes sur les changements.",
  "Documentation": "J’ai documenté les processus, les flux de travail, les problèmes et les résultats de tests.",
  "Microsoft Office Suite": "Utilisation quotidienne pour les rapports, la planification et le travail administratif.",
  "Problem-Solving": "J’ai résolu des problèmes de clients et des problèmes techniques à titre de responsable de l’équipe de soutien.",
  "Leadership": "J’ai dirigé l’équipe d’intégration de systèmes et de soutien à la clientèle.",
  "Teamwork": "J’ai collaboré avec la R-D et d’autres équipes pour déployer des améliorations aux systèmes.",
  "Communication": "J’ai expliqué des problèmes techniques aux clients et rédigé des rapports pour mes collègues."
};

const skillNamesFr = {
  "Database Management": "Gestion de bases de données",
  "Data Analysis": "Analyse de données",
  "Business Analysis": "Analyse d’affaires",
  "Requirements Gathering": "Collecte des exigences",
  "Power BI (Basic)": "Power BI (notions de base)",
  "Python (Basic)": "Python (notions de base)",
  "Advanced Excel": "Excel avancé",
  "Microsoft Office Suite": "Suite Microsoft Office",
  "Testing and Validation": "Tests et validation",
  "Troubleshooting": "Dépannage",
  "System Integration": "Intégration de systèmes",
  "Process Improvement": "Amélioration des processus",
  "Problem-Solving": "Résolution de problèmes",
  "Teamwork": "Travail d’équipe"
};

const groupTitlesFr = {
  "Programming and web": "Programmation et web",
  "Data and analysis": "Données et analyse",
  "Testing and systems": "Tests et systèmes",
  "People and problem-solving": "Relations humaines et résolution de problèmes"
};

const questionsFr = {
  "All meters": "Tous les compteurs",
  "Low credit": "Crédit faible",
  "No payment this month": "Aucun paiement ce mois-ci",
  "Credit by area": "Crédit par secteur"
};

function skillText(name) {
  if (lang === "fr") {
    return skillsFr[name];
  }
  return skills[name];
}

function skillLabel(name) {
  if (lang === "fr" && skillNamesFr[name]) {
    return skillNamesFr[name];
  }
  return name;
}

function groupTitle(title) {
  if (lang === "fr") {
    return groupTitlesFr[title];
  }
  return title;
}

function questionLabel(label) {
  if (lang === "fr") {
    return questionsFr[label];
  }
  return label;
}

const skillGroups = [
  { title: "Programming and web", names: ["HTML", "CSS", "JavaScript", "SQL", "Python (Basic)", "GitHub"] },
  { title: "Data and analysis", names: ["Database Management", "Data Analysis", "Business Analysis", "Requirements Gathering", "Power BI (Basic)", "Advanced Excel", "Microsoft Office Suite"] },
  { title: "Testing and systems", names: ["Testing and Validation", "Troubleshooting", "System Integration", "Process Improvement", "Documentation"] },
  { title: "People and problem-solving", names: ["Problem-Solving", "Leadership", "Teamwork", "Communication"] }
];

function buildSkillButtons() {
  chipsBox.textContent = "";
  detailBox.textContent = say("pick");
  for (let i = 0; i < jobs.length; i++) {
    jobs[i].classList.remove("dim");
  }
  let chipNumber = 0;
  for (let g = 0; g < skillGroups.length; g++) {
    const group = skillGroups[g];
    const groupBox = document.createElement("div");
    groupBox.className = "skill-group";
    const heading = document.createElement("h3");
    heading.textContent = groupTitle(group.title);
    const row = document.createElement("div");
    row.className = "chips";

    for (let i = 0; i < group.names.length; i++) {
      const name = group.names[i];
      const button = document.createElement("button");
      button.style.setProperty("--i", (chipNumber * 0.05) + "s");
      chipNumber = chipNumber + 1;
      button.type = "button";
      button.className = "chip";
      button.textContent = skillLabel(name);
      button.setAttribute("aria-pressed", "false");
      button.addEventListener("click", function () {
        showSkill(name, button);
      });
      row.appendChild(button);
    }

    groupBox.appendChild(heading);
    groupBox.appendChild(row);
    chipsBox.appendChild(groupBox);
  }
}

buildSkillButtons();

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
      const groups = {};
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

function showQuestion(question, button) {
  const allButtons = sqlButtons.querySelectorAll(".chip");
  for (let i = 0; i < allButtons.length; i++) {
    allButtons[i].setAttribute("aria-pressed", "false");
  }
  button.setAttribute("aria-pressed", "true");
  sqlCode.textContent = question.sql;

  const rows = question.getRows();
  const columns = Object.keys(rows[0]);
  const table = document.createElement("table");

  const headerRow = table.insertRow();
  for (let i = 0; i < columns.length; i++) {
    const th = document.createElement("th");
    th.textContent = columns[i];
    headerRow.appendChild(th);
  }

  for (let r = 0; r < rows.length; r++) {
    const tableRow = table.insertRow();
    for (let c = 0; c < columns.length; c++) {
      tableRow.insertCell().textContent = rows[r][columns[c]];
    }
  }

  sqlResult.textContent = "";
  sqlResult.appendChild(table);
}

function buildSqlButtons() {
  sqlButtons.textContent = "";
  sqlResult.textContent = "";
  sqlCode.textContent = say("sqlPick");
  questions.forEach(function (question) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "chip";
    button.textContent = questionLabel(question.label);
    button.setAttribute("aria-pressed", "false");
    button.addEventListener("click", function () {
      showQuestion(question, button);
    });
    sqlButtons.appendChild(button);
  });
}

buildSqlButtons();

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

const recommendations = [];

const quotesBox = document.getElementById("quotes");
if (recommendations.length > 0) {
  for (let i = 0; i < recommendations.length; i++) {
    const item = recommendations[i];
    const card = document.createElement("blockquote");
    card.className = "quote reveal";
    const text = document.createElement("p");
    text.textContent = "\u201C" + item.text + "\u201D";
    const person = document.createElement("cite");
    person.textContent = item.name;
    const role = document.createElement("span");
    role.textContent = item.role;
    card.appendChild(text);
    card.appendChild(person);
    card.appendChild(role);
    quotesBox.appendChild(card);
  }
  document.getElementById("recommendations").hidden = false;
  document.getElementById("recNav").hidden = false;
}

const headings = document.querySelectorAll("h2");
for (let i = 0; i < headings.length; i++) {
  headings[i].classList.add("reveal");
}

const revealItems = document.querySelectorAll(".reveal");

if (animationsOn && "IntersectionObserver" in window) {
  const observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.intersectionRatio >= 0.15) {
        entry.target.classList.remove("waiting");
      } else if (!entry.isIntersecting) {
        entry.target.classList.add("waiting");
      }
    });
  }, { threshold: [0, 0.15] });

  revealItems.forEach(function (item) {
    item.classList.add("waiting");
    observer.observe(item);
  });

  const hero = document.querySelector(".hero");
  const heroObserver = new IntersectionObserver(function (entries) {
    if (entries[0].isIntersecting) {
      hero.classList.remove("away");
    } else {
      hero.classList.add("away");
    }
  });
  heroObserver.observe(hero);
}

const progressBar = document.getElementById("progress");

window.addEventListener("scroll", function () {
  const scrollable = document.documentElement.scrollHeight - window.innerHeight;
  let percent = 0;
  if (scrollable > 0) {
    percent = (window.scrollY / scrollable) * 100;
  }
  progressBar.style.width = percent + "%";
});

const copyButton = document.getElementById("copyEmail");
const copyMessage = document.getElementById("copyMessage");

copyButton.addEventListener("click", function () {
  const email = "naomiaikhomu@gmail.com";

  if (navigator.clipboard) {
    navigator.clipboard.writeText(email).then(function () {
      copyMessage.textContent = say("copied");
    }, function () {
      copyMessage.textContent = say("copyFail");
    });
  } else {
    copyMessage.textContent = say("copyFail");
  }
});


const timeline = document.querySelector(".timeline");
const traveler = document.getElementById("traveler");

function moveTraveler() {
  const box = timeline.getBoundingClientRect();
  let position = window.innerHeight / 2 - box.top;
  if (position < 0) {
    position = 0;
  }
  if (position > box.height) {
    position = box.height;
  }
  traveler.style.top = (position - 11) + "px";

  for (let i = 0; i < jobs.length; i++) {
    if (jobs[i].offsetTop + 13 <= position) {
      jobs[i].classList.add("passed");
    } else {
      jobs[i].classList.remove("passed");
    }
  }
}

window.addEventListener("scroll", moveTraveler);
window.addEventListener("resize", moveTraveler);
moveTraveler();


const langButton = document.getElementById("langButton");

function translatePage() {
  const items = document.querySelectorAll("[data-fr]");
  for (let i = 0; i < items.length; i++) {
    if (!items[i].hasAttribute("data-en")) {
      items[i].setAttribute("data-en", items[i].textContent);
    }
    if (lang === "fr") {
      items[i].textContent = items[i].getAttribute("data-fr");
    } else {
      items[i].textContent = items[i].getAttribute("data-en");
    }
  }

  document.documentElement.lang = lang;
  const photo = document.querySelector(".avatar");
  const description = document.querySelector('meta[name="description"]');
  if (lang === "fr") {
    document.title = "Aikhomu Naomi | Programmeur-analyste";
    langButton.textContent = "English";
    photo.alt = "Photo de Aikhomu Naomi";
    description.content = "Aikhomu Naomi est programmeur-analyste à Montréal et possède de l’expérience en SQL, en intégration de systèmes et en dépannage. Découvrez son expérience, ses projets et ses démos interactives.";
  } else {
    document.title = "Aikhomu Naomi | Programmer-Analyst";
    langButton.textContent = "Français";
    photo.alt = "Photo of Aikhomu Naomi";
    description.content = "Aikhomu Naomi is a programmer-analyst in Montreal with experience in SQL, system integration and troubleshooting. See her experience, projects and interactive demos.";
  }

  const cvLinks = document.querySelectorAll(".cv-link");
  for (let i = 0; i < cvLinks.length; i++) {
    if (lang === "fr") {
      cvLinks[i].href = "Naomi-Aikhomu-CV-FR.pdf";
    } else {
      cvLinks[i].href = "Naomi-Aikhomu-CV.pdf";
    }
  }

  applyMotion();
  applyTheme();
  buildSkillButtons();
  buildSqlButtons();
  updateMeter();
}

langButton.addEventListener("click", function () {
  if (lang === "en") {
    lang = "fr";
  } else {
    lang = "en";
  }
  try {
    localStorage.setItem("language", lang);
  } catch (error) {
  }
  translatePage();
});

translatePage();
