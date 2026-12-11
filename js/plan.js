// Calendar file (.ics) and one-page print for a list of {date, title, note}
(function () {
  var L = function (en, ne) { return document.documentElement.lang === "ne" ? ne : en; };
  function ymd(d) { return d.getFullYear() + ("0" + (d.getMonth() + 1)).slice(-2) + ("0" + d.getDate()).slice(-2); }
  function esc(s) { return s.replace(/([\\;,])/g, "\\$1").replace(/\n/g, "\\n"); }
  window.ksIcs = function (events) {
    var out = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//KhetiSathi//EN"];
    events.forEach(function (e, i) {
      var end = new Date(e.date); end.setDate(end.getDate() + 1);
      out.push("BEGIN:VEVENT", "UID:" + ymd(e.date) + "-" + i + "-" + Date.now() + "@khetisathi",
        "DTSTAMP:" + new Date().toISOString().replace(/[-:]|\.\d+/g, ""),
        "DTSTART;VALUE=DATE:" + ymd(e.date), "DTEND;VALUE=DATE:" + ymd(end),
        "SUMMARY:" + esc(e.title), "DESCRIPTION:" + esc(e.note),
        "BEGIN:VALARM", "TRIGGER:-PT6H", "ACTION:DISPLAY", "DESCRIPTION:" + esc(e.title), "END:VALARM", "END:VEVENT");
    });
    out.push("END:VCALENDAR");
    var a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([out.join("\r\n")], { type: "text/calendar" }));
    a.download = "khetisathi-plan.ics";
    document.body.appendChild(a); a.click(); a.remove();
  };
  window.ksPrint = function (title, events) {
    var s = document.getElementById("ksSheet") || document.body.appendChild(document.createElement("div"));
    s.id = "ksSheet"; s.setAttribute("data-no-translate", "");
    s.innerHTML = "<h1>KhetiSathi: " + title + "</h1><table>" + events.map(function (e) {
      return "<tr><td>" + e.date.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }) +
        "</td><td><b>" + e.title + "</b><br>" + e.note + "</td></tr>";
    }).join("") + "</table><p>" + L("General guidance. Ask your local agriculture office.", "सामान्य सल्लाह। स्थानीय कृषि कार्यालयमा सोध्नुहोस्।") + "</p>";
    window.print();
  };
  var y = document.getElementById("ksYear");
  if (y) {
    y.innerHTML = '<button data-a="ics">Add year plan to phone calendar</button> <button data-a="print">Print year plan</button>';
    y.onclick = function (ev) {
      var a = ev.target.getAttribute("data-a"); if (!a) return;
      var p = window.ksYearPlan();
      if (a === "ics") window.ksIcs(p); else window.ksPrint(document.getElementById("hpRegionPill").textContent, p);
    };
    Object.assign(window.KS_NE, { "Add year plan to phone calendar": "वर्षभरिको योजना फोन पात्रोमा राख्नुहोस्", "Print year plan": "वर्षभरिको योजना छाप्नुहोस्" });
  }
})();
