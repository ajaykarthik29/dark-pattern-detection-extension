chrome.tabs.query({active: true, currentWindow: true}, function(tabs) {

  chrome.tabs.sendMessage(tabs[0].id, {action: "getData"}, function(res) {

    if (!res) {
      document.getElementById("warnings").innerText = "Refresh page.";
      return;
    }

    // ===== BARS =====
    document.getElementById("urgencyBar").style.width = (res.urgency * 20) + "%";
    document.getElementById("scarcityBar").style.width = (res.scarcity * 20) + "%";
    document.getElementById("pressureBar").style.width = (res.pressure * 20) + "%";

    // ===== RISK =====
    let riskBox = document.getElementById("riskBox");
    riskBox.innerText = "Risk: " + res.risk;

    riskBox.classList.remove("high", "medium", "low");

    if(res.risk === "High") riskBox.classList.add("high");
    else if(res.risk === "Medium") riskBox.classList.add("medium");
    else riskBox.classList.add("low");

    // ===== TRUST CIRCLE =====
    let circle = document.getElementById("trustCircle");
    let trust = res.trust;

    circle.innerText = trust + "%";

    circle.style.background = `conic-gradient(
      #4caf50 ${trust}%,
      #444 ${trust}%
    )`;

    // ===== WARNINGS =====
    let warn = "";

    if(res.suspiciousScript) warn += "⚠ Suspicious Script\n";
    if(res.hiddenIframe) warn += "⚠ Hidden Iframe\n";
    if(res.phishingLink) warn += "⚠ Phishing Link\n";
    if(res.fakeTimer) warn += "⚠ Fake Timer\n";

    document.getElementById("warnings").innerText = warn;

  });

});