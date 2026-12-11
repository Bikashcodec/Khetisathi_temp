// KhetiSathi language switcher (English <-> Nepali)
// Translations live in js/i18n-ne.js as  "English text": "नेपाली पाठ".
// To translate something new, just add a line there — no page changes needed.
(function () {
    // Each language: exact phrases + patterns. English entries only tidy up text that
    // was written in both languages (e.g. "Cereals / अन्नबाली" -> "Cereals").
    var DICTS = {
        ne: { words: window.KS_NE || {}, patterns: window.KS_NE_PATTERNS || [] },
        en: { words: window.KS_EN || {}, patterns: window.KS_EN_PATTERNS || [] }
    };
    var KEY = 'ks-lang';
    var lang = 'en';
    var originals = new WeakMap();   // text node -> original English
    var attrOriginals = new WeakMap(); // element -> {attr: original}
    var originalTitle = document.title;
    var observer;

    try { lang = localStorage.getItem(KEY) === 'ne' ? 'ne' : 'en'; } catch (e) {}

    function clean(s) { return s.replace(/\s+/g, ' ').trim(); }

    // Find the Nepali for one piece of English text (exact match, then patterns)
    function tr(text) {
        var key = clean(text);
        if (!key) return null;
        var d = DICTS[lang];
        if (Object.prototype.hasOwnProperty.call(d.words, key)) return d.words[key];
        for (var i = 0; i < d.patterns.length; i++) {
            var m = key.match(d.patterns[i][0]);
            if (m) return d.patterns[i][1](m, trOrSame);
        }
        return null;
    }
    function trOrSame(text) { var t = tr(text); return t === null ? text : t; }

    function skip(node) {
        var p = node.parentElement;
        return !p || p.closest('script, style, [data-no-translate]');
    }

    function translateNode(node) {
        if (node.nodeType === 3) {
            if (skip(node)) return;
            var orig = originals.has(node) ? originals.get(node) : node.nodeValue;
            var t = tr(orig);
            if (t !== null) {
                originals.set(node, orig);
                var lead = orig.match(/^\s*/)[0], tail = orig.match(/\s*$/)[0];
                if (node.nodeValue !== lead + t + tail) node.nodeValue = lead + t + tail;
            } else if (originals.has(node)) {
                node.nodeValue = originals.get(node);
                originals.delete(node);
            }
            return;
        }
        if (node.nodeType !== 1 || node.matches('script, style, [data-no-translate]')) return;
        ['placeholder', 'title', 'aria-label', 'alt'].forEach(function (a) {
            if (!node.hasAttribute(a)) return;
            var store = attrOriginals.get(node) || {};
            var orig = a in store ? store[a] : node.getAttribute(a);
            var t = tr(orig);
            if (t !== null) { store[a] = orig; attrOriginals.set(node, store); node.setAttribute(a, t); }
            else if (a in store) { node.setAttribute(a, store[a]); }
        });
        for (var c = node.firstChild; c; c = c.nextSibling) translateNode(c);
    }

    function updateToggle() {
        document.querySelectorAll('[data-lang-toggle]').forEach(function (b) {
            // The button names the language you can switch TO
            b.textContent = lang === 'ne' ? 'English' : 'नेपाली';
            b.setAttribute('lang', lang === 'ne' ? 'en' : 'ne');
            b.setAttribute('aria-label', lang === 'ne' ? 'Switch to English' : 'नेपालीमा हेर्नुहोस्');
        });
    }

    function apply() {
        if (observer) observer.disconnect();
        document.documentElement.lang = lang;
        document.title = trOrSame(originalTitle);
        // The crops page has its own bilingual renderer: let it draw in the chosen language
        if (typeof window.setLangMode === 'function') {
            try { window.setLangMode(lang); } catch (e) {}
        }
        translateNode(document.body);
        updateToggle();
        // Keep translating content that pages add later (calendar, fertilizer table...)
        observer = new MutationObserver(function (muts) {
            observer.disconnect();
            muts.forEach(function (m) {
                if (m.type === 'characterData') {
                    originals.delete(m.target); // the page wrote new English text
                    translateNode(m.target);
                }
                m.addedNodes.forEach(translateNode);
            });
            observe();
        });
        observe();
    }
    function observe() {
        observer.observe(document.body, { childList: true, subtree: true, characterData: true });
    }

    window.ksSetLang = function (next) {
        lang = next === 'ne' ? 'ne' : 'en';
        try { localStorage.setItem(KEY, lang); } catch (e) {}
        apply();
    };

    document.addEventListener('click', function (e) {
        if (e.target.closest('[data-lang-toggle]')) window.ksSetLang(lang === 'ne' ? 'en' : 'ne');
    });

    apply();
})();
