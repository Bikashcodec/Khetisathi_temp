(function () {
  var box = document.getElementById("ksCalc"), R = window.KS_RATES, events = [], name = "";
  var UNITS = [["ropani", 508.72, "रोपनी"], ["kattha", 338.63, "कट्ठा"], ["bigha", 6772.63, "बिघा"], ["hectare", 10000, "हेक्टर"], ["m²", 1, "वर्ग मिटर"]];
  function L(en, ne) { return document.documentElement.lang === "ne" ? ne : en; }
  function kg(v) { return (v < 10 ? v.toFixed(2) : v.toFixed(1)) + L(" kg", " के.जी."); }
  function draw() {
    var old = {}; box.querySelectorAll("select,input").forEach(function (e) { old[e.id] = e.value; });
    var t = new Date(), today = new Date(t - t.getTimezoneOffset() * 6e4).toISOString().slice(0, 10);
    box.setAttribute("data-no-translate", "");
    box.innerHTML = "<h2>" + L("Fertilizer calculator", "मल हिसाब") + "</h2><div class='ks-row'><label>" + L("Crop", "बाली") + "<select id='kc'>" +
      R.map(function (r, i) { return "<option value='" + i + "'>" + L(r[1], r[2]) + "</option>"; }).join("") + "</select></label><label>" +
      L("Land area", "जग्गा") + "<input id='ka' type='number' min='0' step='any' value='1'></label><label>" + L("Unit", "एकाइ") + "<select id='ku'>" +
      UNITS.map(function (u, i) { return "<option value='" + i + "'>" + L(u[0], u[2]) + "</option>"; }).join("") + "</select></label><label>" +
      L("Sowing or planting date", "रोप्ने मिति") + "<input id='kd' type='date' value='" + today + "'></label></div><div id='ko' aria-live='polite'></div>";
    for (var id in old) document.getElementById(id).value = old[id];
    calc();
  }
  function calc() {
    var v = function (id) { return document.getElementById(id).value; };
    var r = R[v("kc")], ha = v("ka") * UNITS[v("ku")][1] / 10000, out = document.getElementById("ko");
    if (!(ha > 0) || !v("kd")) { out.textContent = L("Enter the land area and date.", "जग्गा र मिति भर्नुहोस्।"); return; }
    var dap = r[4] * ha / .46, urea = Math.max(0, r[3] * ha - dap * .18) / .46, mop = r[5] * ha / .6;
    var lentil = r[0] === "lentil", leafy = /spinach|greens|fenugreek|lettuce|amaranth|radish/.test(r[0]);
    var days = r[0] === "wheat" ? [21, 50] : leafy ? [15, 25] : [30, 55];
    function ev(n, title, note) { var d = new Date(v("kd") + "T00:00"); d.setDate(d.getDate() + n); events.push({ date: d, title: title, note: note }); }
    name = L(r[1], r[2]) + ", " + v("ka") + " " + L(UNITS[v("ku")][0], UNITS[v("ku")][2]); events = [];
    ev(0, L("At sowing: ", "रोप्दा: ") + name, L("Compost ", "कम्पोस्ट ") + kg(r[6] * 1000 * ha) + ", DAP " + kg(dap) + ", MOP " + kg(mop) + L(", Urea ", ", युरिया ") + kg(lentil ? urea : urea / 2));
    if (!lentil) days.forEach(function (n, i) { ev(n, L("Top dressing " + (i + 1) + ": ", "टप ड्रेसिङ " + (i + 1) + ": ") + name, L("Urea ", "युरिया ") + kg(urea / 4) + L(". Apply on moist soil, not before heavy rain.", "। चिस्यान भएको माटोमा हाल्नुहोस्, भारी वर्षाअघि होइन।")); });
    out.innerHTML = "<table>" + events.map(function (e) { return "<tr><td>" + e.date.toLocaleDateString("en-GB", { day: "numeric", month: "short" }) + "</td><td><b>" + e.title + "</b><br>" + e.note + "</td></tr>"; }).join("") +
      "</table><p><small>" + L("Based on this site's rate (N-P-K): ", "यस साइटको सिफारिस (N-P-K): ") + r[7] + L(". Ranges use the middle value. Timing is a general estimate; a soil test is better.", "। दायरा भएमा बीचको मान लिइएको छ। समय अनुमानित हो; माटो परीक्षण अझ राम्रो।") +
      "</small></p><button data-a='ics'>" + L("Add to phone calendar", "फोन पात्रोमा राख्नुहोस्") + "</button> <button data-a='print'>" + L("Print", "छाप्नुहोस्") + "</button>";
  }
  box.addEventListener("input", calc);
  box.addEventListener("click", function (e) { var a = e.target.getAttribute("data-a"); if (a === "ics") ksIcs(events); if (a === "print") ksPrint(name, events); });
  new MutationObserver(draw).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
  draw();
})();
