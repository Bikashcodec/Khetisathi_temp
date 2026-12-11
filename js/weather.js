// Forecast: Open-Meteo (free for non-commercial use, CC BY 4.0, attribution required)
(function () {
  var box = document.getElementById("ksWeather");
  var P = [["Kathmandu", "काठमाडौं", 27.71, 85.32], ["Pokhara", "पोखरा", 28.21, 83.99], ["Biratnagar", "विराटनगर", 26.45, 87.27], ["Chitwan", "चितवन", 27.68, 84.43], ["Nepalgunj", "नेपालगञ्ज", 28.05, 81.62], ["Dhangadhi", "धनगढी", 28.69, 80.59], ["Surkhet", "सुर्खेत", 28.6, 81.62], ["Jumla", "जुम्ला", 29.27, 82.18]];
  var i = +localStorage.getItem("ks-place") || 0;
  function L(en, ne) { return document.documentElement.lang === "ne" ? ne : en; }
  function show(d, at) {
    var x = d.daily, k = x.time.indexOf(new Date(Date.now() + 20700000).toISOString().slice(0, 10)), tips = [];
    if (k < 0 || k + 1 >= x.time.length) return fail();
    if (x.precipitation_sum[k] >= 10 || x.precipitation_sum[k + 1] >= 10) tips.push(L("Heavy rain expected today or tomorrow: delay fertilizer and spraying, and clear drains.", "आज वा भोलि धेरै पानी पर्न सक्छ: मल र औषधि पछि हाल्नुहोस्, निकास सफा गर्नुहोस्।"));
    else if (x.precipitation_probability_max[k + 1] >= 60) tips.push(L("Rain is likely tomorrow: wait before spraying.", "भोलि पानी पर्ने सम्भावना छ: औषधि छर्न पर्खनुहोस्।"));
    if (x.wind_speed_10m_max[k] >= 20) tips.push(L("Windy today: avoid spraying.", "आज हावा चल्छ: औषधि नछर्नुहोस्।"));
    if (x.temperature_2m_min[k + 1] <= 4) tips.push(L("Cold night ahead: protect seedlings from frost.", "रात चिसो हुन्छ: बेर्नालाई तुसारोबाट जोगाउनुहोस्।"));
    if (x.temperature_2m_max[k] >= 35) tips.push(L("Very hot: water in the morning or evening.", "धेरै गर्मी: बिहान वा साँझ सिँचाइ गर्नुहोस्।"));
    if (!tips.length) tips.push(L("No weather warning for field work.", "खेतको कामका लागि मौसम चेतावनी छैन।"));
    out(tips.map(function (t) { return "<li>" + t + "</li>"; }).join(""), L("Forecast fetched ", "पूर्वानुमान लिएको समय ") + new Date(at).toLocaleString("en-GB"));
  }
  function fail() { out("<li>" + L("Connect to the internet to get the forecast.", "पूर्वानुमानका लागि इन्टरनेट जोड्नुहोस्।") + "</li>", ""); }
  function out(list, when) {
    box.innerHTML = "<h2>" + L("Weather tips", "मौसम सल्लाह") + "</h2><select aria-label='Place'>" + P.map(function (p, n) { return "<option value='" + n + "'" + (n === i ? " selected" : "") + ">" + L(p[0], p[1]) + "</option>"; }).join("") +
      "</select><ul>" + list + "</ul><small>" + when + " <a href='https://open-meteo.com/'>Weather data by Open-Meteo.com</a> (<a href='https://creativecommons.org/licenses/by/4.0/'>CC BY 4.0</a>)</small>";
  }
  function load() {
    var n = i, key = "ks-wx-" + n, saved = JSON.parse(localStorage.getItem(key) || "null");
    if (saved) show(saved.d, saved.at); else out("<li>…</li>", "");
    fetch("https://api.open-meteo.com/v1/forecast?latitude=" + P[n][2] + "&longitude=" + P[n][3] + "&daily=precipitation_sum,precipitation_probability_max,temperature_2m_max,temperature_2m_min,wind_speed_10m_max&timezone=Asia%2FKathmandu&forecast_days=3")
      .then(function (r) { if (!r.ok) throw 0; return r.json(); })
      .then(function (d) { localStorage.setItem(key, JSON.stringify({ d: d, at: Date.now() })); if (n === i) show(d, Date.now()); })
      .catch(function () { if (!saved && n === i) fail(); });
  }
  box.setAttribute("data-no-translate", "");
  box.onchange = function (e) { i = +e.target.value; localStorage.setItem("ks-place", i); load(); };
  new MutationObserver(load).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
  load();
})();
