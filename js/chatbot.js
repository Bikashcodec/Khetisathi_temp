// KhetiSathi chat assistant (GitHub Pages: uses a Cloudflare Worker. Local: needs server.js running)
(function () {
  // On GitHub Pages there is no server, so the chat talks to a small Cloudflare Worker.
  // After deploying it, paste its address between the last two quotes on the line below, e.g.
  //   'https://khetisathi-chat.YOUR-NAME.workers.dev/api/chat'
  // Leave it empty to use the local server instead (node server.js).
  var REMOTE_API = window.KS_CHAT_API || '';
  var API = REMOTE_API
    || ((location.protocol === 'file:' || /^550\d$/.test(location.port) ? 'http://localhost:3000' : '') + '/api/chat');
  var history = [], busy = false;

  // DEMO MODE: fixed answers used when the AI service is not available (not real AI)
  var DEMO = [
    { keys: ['rice', 'paddy', 'dhan', 'धान'],
      en: 'Rice: raise the nursery in Jestha (May-June), transplant in Asar (June-July) and harvest in Kartik-Mangsir (Oct-Nov). Timing varies by region.',
      ne: 'धान: जेठमा बेर्ना राख्नुहोस्, असारमा रोप्नुहोस् र कात्तिक-मंसिरमा काट्नुहोस्। समय क्षेत्रअनुसार फरक पर्छ।' },
    { keys: ['wheat', 'gahu', 'गहुँ', 'गहु'],
      en: 'Wheat: sow in Kartik-Mangsir (Nov) and harvest in Chaitra-Baisakh. Water about 21 days after sowing.',
      ne: 'गहुँ: कात्तिक-मंसिरमा छर्नुहोस् र चैत-वैशाखमा काट्नुहोस्। छरेको करिब २१ दिनमा सिँचाइ गर्नुहोस्।' },
    { keys: ['maize', 'corn', 'makai', 'मकै'],
      en: 'Maize: in the hills, sow in Chaitra-Baisakh (Mar-May). Keep the field well drained.',
      ne: 'मकै: पहाडमा चैत-वैशाखमा छर्नुहोस्। खेतमा पानी जम्न नदिनुहोस्।' },
    { keys: ['potato', 'alu', 'aalu', 'आलु'],
      en: 'Potato: plant in Kartik-Mangsir in the Terai and Magh-Falgun in the mid-hills. Earth up after about 30 days.',
      ne: 'आलु: तराईमा कात्तिक-मंसिर र मध्य पहाडमा माघ-फागुनमा रोप्नुहोस्। करिब ३० दिनमा माटो चढाउनुहोस्।' },
    { keys: ['fertilizer', 'fertiliser', 'compost', 'soil', 'mal', 'mato', 'मल', 'माटो'],
      en: 'Fertilizer: test your soil first, use well-rotted compost and add chemical fertilizer as the test advises.',
      ne: 'मल: पहिले माटो जाँच गराउनुहोस्, राम्ररी पाकेको कम्पोस्ट प्रयोग गर्नुहोस् र जाँचको सल्लाहअनुसार रासायनिक मल हाल्नुहोस्।' }
  ];
  function demoReply(text) {
    var words = text.toLowerCase().split(/[\s,.?!।/-]+/);
    var nepali = /[\u0900-\u097F]/.test(text)
      || words.some(function (w) { return /^(dhan|gahu|makai|alu|aalu|mal|mato|kahile|kasari|ropne|namaste)$/.test(w); });
    var found = DEMO.filter(function (d) {
      return d.keys.some(function (k) {
        return words.some(function (w) {
          if (/[\u0900-\u097F]/.test(k)) return w.indexOf(k) === 0 && (k !== 'मल' || /^मल(को|मा|हरू)?$/.test(w));
          return w === k || w === k + 's';
        });
      });
    });
    if (found.length) return found.map(function (d) { return nepali ? d.ne : d.en; }).join('\n\n');
    return nepali ? 'यो डेमो मोड हो। धान, गहुँ, मकै, आलु वा मलबारे सोध्नुहोस्।'
      : 'This is demo mode. Please ask about rice, wheat, maize, potato or fertilizer.';
  }

  var css = document.createElement('style');
  css.textContent = '#ks-chat{position:fixed;right:18px;bottom:18px;z-index:9999;font-family:"Noto Sans Devanagari",sans-serif;font-size:14px}'
    + '#ks-chat button{cursor:pointer;border:0;background:#015B46;color:#fff;border-radius:22px;padding:10px 16px;font:inherit}'
    + '#ks-box{display:none;flex-direction:column;width:min(340px,calc(100vw - 36px));height:min(460px,70vh);background:#fff;color:#123;border:1px solid #015B46;border-radius:12px;overflow:hidden;margin-bottom:10px;box-shadow:0 8px 24px rgba(0,0,0,.2)}'
    + '#ks-head{background:#CAFFD6;color:#015B46;padding:10px 12px;font-weight:700}'
    + '#ks-log{flex:1;overflow-y:auto;padding:10px;display:flex;flex-direction:column;gap:8px}'
    + '.ks-m{padding:8px 11px;border-radius:10px;white-space:pre-wrap;overflow-wrap:anywhere;max-width:85%;line-height:1.5;background:#eef6f0;align-self:flex-start}'
    + '.ks-u{background:#015B46;color:#fff;align-self:flex-end}'
    + '#ks-form{display:flex;gap:6px;padding:8px;border-top:1px solid #ddd}'
    + '#ks-in{flex:1;min-width:0;border:1px solid #bbb;border-radius:8px;padding:8px;font:inherit;background:#fff;color:#000}';
  document.head.appendChild(css);

  var root = document.createElement('div');
  root.id = 'ks-chat';
  root.setAttribute('data-no-translate', '');
  root.innerHTML = '<div id="ks-box"><div id="ks-head">KhetiSathi Assistant / खेतीसाथी सहायक</div><div id="ks-log" aria-live="polite"></div>'
    + '<form id="ks-form"><input id="ks-in" maxlength="1000" autocomplete="off" aria-label="Message" placeholder="Ask / सोध्नुहोस्..."><button>➤</button></form></div>'
    + '<div style="text-align:right"><button type="button" id="ks-open">💬 Chat / कुराकानी</button></div>';
  document.body.appendChild(root);

  var box = root.querySelector('#ks-box'), log = root.querySelector('#ks-log'), input = root.querySelector('#ks-in');
  function add(text, mine) {
    var d = document.createElement('div');
    d.className = 'ks-m' + (mine ? ' ks-u' : '');
    d.textContent = text;
    log.appendChild(d);
    log.scrollTop = log.scrollHeight;
    return d;
  }
  add('Namaste! Ask me about farming in English or Nepali.\nनमस्ते! खेतीबारे नेपाली वा अंग्रेजीमा सोध्नुहोस्।');

  root.querySelector('#ks-open').onclick = function () {
    var open = box.style.display !== 'flex';
    box.style.display = open ? 'flex' : 'none';
    if (open) input.focus();
  };

  root.querySelector('#ks-form').onsubmit = async function (e) {
    e.preventDefault();
    var text = input.value.trim();
    if (!text || busy) return;
    busy = true;
    input.value = '';
    add(text, true);
    var wait = add('...');
    try {
      var r = await fetch(API, { method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: history.concat({ role: 'user', content: text }) }) });
      var data = await r.json();
      if (!r.ok) throw new Error(data.error);
      wait.textContent = data.reply;
      history.push({ role: 'user', content: text }, { role: 'assistant', content: data.reply });
      history = history.slice(-10);
    } catch (err) {
      wait.textContent = '[Demo]\n' + demoReply(text);
    }
    busy = false;
    log.scrollTop = log.scrollHeight;
  };
})();
