// ================== COUNTS ==================
let counts = {
  urgency: 0,
  scarcity: 0,
  pressure: 0
};

let security = {
  suspiciousScript: false,
  hiddenIframe: false,
  phishingLink: false,
  fakeTimer: false
};

// ================== KEYWORDS ==================
const patterns = {

  urgency: [
    "hurry", "act now", "last chance", "urgent", "buy now",
    "limited time", "offer ends soon", "ending soon", "closing soon",
    "don’t wait", "grab now", "only today", "expires today",
    "instant access", "fast selling", "selling fast", "quick buy",
    "rush now", "time is running out", "before it's gone",
    "only a few hours left", "ending in minutes", "limited period",
    "today only", "flash sale", "deal ends today", "act fast",
    "offer ending", "expires soon", "limited hours"
  ],

  scarcity: [
    "only 1 left", "only few left", "only limited stock",
    "limited stock available", "almost gone", "few items left",
    "stock running out", "selling out", "almost sold out",
    "low stock", "last few items", "only available today",
    "in high demand", "few remaining", "going fast",
    "almost finished", "limited quantity", "only available now",
    "while supplies last", "available for short time",
    "stock nearly gone", "few units left", "running low",
    "scarce availability", "inventory low", "selling quickly",
    "almost out of stock", "just a few left", "only x left"
  ],

  pressure: [
    "don’t miss", "don't miss", "verify now", "account suspended",
    "final warning", "last reminder", "take action now",
    "confirm immediately", "respond now", "act immediately",
    "important notice", "critical alert", "your account at risk",
    "security alert", "immediate action required",
    "failure to act", "avoid suspension", "update now",
    "complete now", "urgent response needed",
    "you must act", "mandatory action", "comply now",
    "final notice", "this is your last chance",
    "immediate verification required", "respond within 24 hours",
    "failure will result", "risk of account closure",
    "click now to secure"
  ]

};

// ================== REGEX ==================
const regexPatterns = {

  scarcity: [
    /only\s+\d+\s+(item|items|left|stock)/gi,
    /\d+\s+(items|units|left)\s+remaining/gi,
    /only\s+few\s+left/gi
  ],

  urgency: [
    /offer\s+ends\s+in\s+\d+/gi,
    /\d+\s+(minutes|seconds|hours)\s+left/gi,
    /limited\s+time/gi
  ]

};

// ================== TARGET ==================
function getTarget() {
  return document.querySelector("div[role='main']") || document.body;
}

// ================== MAIN ==================
function analyzePage() {

  let target = getTarget();
  let text = target.innerHTML;

  // ===== KEYWORD DETECTION =====
  for (let cat in patterns) {
    patterns[cat].forEach(word => {

      let regex = new RegExp(word, "gi");

      if (regex.test(text)) counts[cat]++;

      text = text.replace(
        regex,
        `<span style="background:yellow;font-weight:bold;">$&</span>`
      );
    });
  }

  // ===== REGEX DETECTION =====
  for (let cat in regexPatterns) {
    regexPatterns[cat].forEach(regex => {

      let matches = text.match(regex);

      if (matches) counts[cat] += matches.length;

      text = text.replace(
        regex,
        `<span style="background:orange;font-weight:bold;">$&</span>`
      );
    });
  }

  target.innerHTML = text;

  // ===== CONTEXT DETECTION =====
  document.querySelectorAll("button, a").forEach(el => {
    let t = el.innerText.toLowerCase();
    if (t.includes("act now") || t.includes("buy now")) {
      el.style.border = "2px solid red";
    }
  });

  // ===== PHISHING LINK =====
  document.querySelectorAll("a").forEach(link => {
    let txt = link.innerText.trim();
    let href = link.href;

    if (txt.includes(".com") && !href.includes(txt)) {
      security.phishingLink = true;
      link.style.background = "red";
      link.style.color = "white";
    }
  });

  // ===== TIMER DETECTION =====
  let timerRegex = /\d+\s+(minutes|seconds|hours)/gi;
  if (timerRegex.test(document.body.innerText)) {
    security.fakeTimer = true;
  }

  // ===== SCRIPT DETECTION =====
  document.querySelectorAll("script").forEach(s => {
    if (s.innerText.includes("eval(")) {
      security.suspiciousScript = true;
    }
  });

  // ===== IFRAME DETECTION =====
  document.querySelectorAll("iframe").forEach(f => {
    let style = window.getComputedStyle(f);
    if (
      style.display === "none" ||
      style.visibility === "hidden" ||
      f.width == 0 ||
      f.height == 0
    ) {
      security.hiddenIframe = true;
    }
  });

  // ================== SCORING ==================
  let score =
    counts.urgency * 2 +
    counts.scarcity * 3 +
    counts.pressure * 2 +
    (security.suspiciousScript ? 5 : 0) +
    (security.hiddenIframe ? 5 : 0) +
    (security.phishingLink ? 5 : 0) +
    (security.fakeTimer ? 3 : 0);

  let risk = "Low";

  if (score >= 12) risk = "High";
  else if (score >= 6) risk = "Medium";

  // ================== FIXED TRUST LOGIC ==================
  let trust = 100 - (score * 3);

  if (trust < 20) trust = 20; // minimum cap
  if (trust > 100) trust = 100;

  // ================== FLOATING WARNING ==================
  showWarning(risk);

  // Save result
  window.analysisResult = {
    ...counts,
    score,
    risk,
    trust,
    ...security
  };
}

// ================== FLOATING WARNING ==================
function showWarning(risk) {

  let box = document.createElement("div");

  box.innerText = `⚠ Risk: ${risk}`;

  box.style.position = "fixed";
  box.style.top = "10px";
  box.style.right = "10px";
  box.style.background = risk === "High" ? "red" : "orange";
  box.style.color = "white";
  box.style.padding = "10px";
  box.style.zIndex = "9999";
  box.style.borderRadius = "6px";
  box.style.fontWeight = "bold";

  document.body.appendChild(box);
}

// ================== RUN ==================
analyzePage();

// ================== POPUP COMM ==================
chrome.runtime.onMessage.addListener((req, sender, sendResponse) => {
  if (req.action === "getData") {
    sendResponse(window.analysisResult);
  }
});