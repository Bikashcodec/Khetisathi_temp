// KhetiSathi farming calendar: region data + rendering.
// This file must load AFTER js/i18n-ne.js and BEFORE js/i18n.js (see calendar.html),
// because T("English", "नेपाली") below also registers the Nepali text with the switcher.
(function () {
    "use strict";

    var NE = (window.KS_NE = window.KS_NE || {});
    // T(english, nepali): returns the English text and remembers its Nepali translation.
    // If the phrase is already translated somewhere else on the site, the old one is kept.
    function T(en, ne) {
        if (ne && !Object.prototype.hasOwnProperty.call(NE, en)) NE[en] = ne;
        return en;
    }

    // "Region: Hilly" -> "क्षेत्र: पहाड"
    (window.KS_NE_PATTERNS = window.KS_NE_PATTERNS || []).unshift([
        /^Region: (.+)$/,
        function (m, t) { return "क्षेत्र: " + t(m[1]); }
    ]);

    // ---------- Page text ----------
    T("Select your region", "आफ्नो क्षेत्र छान्नुहोस्");
    T("Roughly above 2,000 m", "करिब २,००० मिटरभन्दा माथि");
    T("Roughly 600–2,000 m", "करिब ६००–२,००० मिटर");
    T("Roughly below 600 m", "करिब ६०० मिटरभन्दा तल");
    T("Tap a month to see what to do. The colour shows the main job of that month.",
      "के गर्ने भनेर हेर्न महिनामा थिच्नुहोस्। रङले त्यस महिनाको मुख्य काम देखाउँछ।");
    T("General guidance: exact timing changes with your altitude, local weather and crop variety. Ask your local agriculture office for advice.",
      "सामान्य मार्गदर्शन: ठ्याक्कै समय तपाईंको उचाइ, स्थानीय मौसम र बालीको जातअनुसार फरक हुन्छ। थप सल्लाहका लागि स्थानीय कृषि कार्यालयमा सोध्नुहोस्।");
    T("Mountain", "हिमाल"); T("Hilly", "पहाड"); T("Terai", "तराई");
    T("Sowing", "रोपाइँ"); T("Care", "स्याहार"); T("Harvest", "कटानी"); T("Prep", "तयारी");

    var TYPE_LABEL = { sow: "Sowing", care: "Care", harvest: "Harvest", prep: "Prep" };
    var SEASON_LABEL = { monsoon: "Monsoon", winter: "Winter", spring: "Spring / Zaid" };

    // ---------- The 12 Nepali months ----------
    var MONTHS = [
        { name: "Baishakh", period: "Apr–May", season: "Season: Spring / Summer (Zaid)" },
        { name: "Jestha",   period: "May–Jun", season: "Season: Pre-Monsoon / Zaid" },
        { name: "Ashadh",   period: "Jun–Jul", season: "Season: Monsoon (Kharif)" },
        { name: "Shrawan",  period: "Jul–Aug", season: "Season: Monsoon (Kharif)" },
        { name: "Bhadra",   period: "Aug–Sep", season: "Season: Late Monsoon (Kharif)" },
        { name: "Ashwin",   period: "Sep–Oct", season: "Season: Post-Monsoon" },
        { name: "Kartik",   period: "Oct–Nov", season: "Season: Autumn / Rabi Prep" },
        { name: "Mangsir",  period: "Nov–Dec", season: "Season: Early Winter (Rabi)" },
        { name: "Poush",    period: "Dec–Jan", season: "Season: Winter (Rabi)" },
        { name: "Magh",     period: "Jan–Feb", season: "Season: Peak Winter (Rabi)" },
        { name: "Falgun",   period: "Feb–Mar", season: "Season: Late Winter / Spring" },
        { name: "Chaitra",  period: "Mar–Apr", season: "Season: Spring / Zaid" }
    ];

    // ---------- Crop information (same for every region) ----------
    var CROPS = {
        paddy: {
            name: T("Paddy (Rice)", "धान"),
            tip: T("Maintain 2–5 cm standing water after transplanting.", "रोपेपछि खेतमा २–५ से.मि. पानी जमाइराख्नुहोस्।"),
            summary: T("Primary monsoon cereal requiring puddled soil, nursery transplanting, steady water depth, and timely weeding."),
            soilWater: T("Clay/silty-loam with good water retention; keep 2–5 cm standing water in vegetative stage, drain before harvest."),
            keyCare: T("Transplant 20–25 day seedlings; weed at 20–25 days; apply split nitrogen topdressing."),
            pestWatch: T("Watch for stem borer, leaf folder, and rice blast during humid monsoon spells.")
        },
        maize: {
            name: T("Maize", "मकै"),
            tip: T("Keep drainage clear during heavy rain; earth up at knee height."),
            summary: T("Fast-growing warm-season crop sensitive to standing waterlogging and moisture stress at silking."),
            soilWater: T("Well-drained fertile loam; needs good moisture at knee-high, tasseling, and cob-filling stages without waterlogging."),
            keyCare: T("Earth up rows at knee height to support brace roots and clear drainage channels."),
            pestWatch: T("Monitor for fall armyworm, stem borer, and turcicum leaf blight.")
        },
        wheat: {
            name: T("Wheat", "गहुँ"),
            tip: T("Critical watering at crown root initiation (~21 days)."),
            summary: T("Cool-season grain crop that depends on timely crown root irrigation and dry, sunny harvest conditions."),
            soilWater: T("Loam to clay-loam; critical irrigation at CRI (~21 days), tillering, booting/heading, and grain filling."),
            keyCare: T("Ensure fine seedbed tilth, balanced basal nutrition, and early broad-leaf/grassy weed control."),
            pestWatch: T("Scout for rusts (yellow/brown/black), aphids, and lodging in windy weather.")
        },
        mustard: {
            name: T("Mustard", "तोरी"),
            tip: T("Thin early and check flowering tops for aphids."),
            summary: T("Winter oilseed crop planted on residual soil moisture that matures in late winter/early spring."),
            soilWater: T("Well-drained sandy-loam to loam; light irrigation at branching/pod formation if topsoil dries."),
            keyCare: T("Thin dense plants within 2–3 weeks of sowing and harvest pods in the morning to reduce shattering."),
            pestWatch: T("Check flower buds and pods for mustard aphids and sawfly while protecting pollinators.")
        },
        potato: {
            name: T("Potato", "आलु"),
            tip: T("Earth up ridges at ~30 days; watch for blight in fog."),
            summary: T("High-value tuber crop requiring loose ridged soil, earthing up, and protection from cool/foggy fungal diseases."),
            soilWater: T("Loose, fertile, well-drained loam rich in organic matter; maintain even moisture during tuber bulking."),
            keyCare: T("Plant healthy seed tubers on ridges and earth up soil around stems at ~30 days."),
            pestWatch: T("Watch closely for late blight and early blight during cool, foggy, or humid nights.")
        },
        mung: {
            name: T("Mung Bean", "मुङ"),
            tip: T("Irrigate every 10–12 days; helps enrich soil nitrogen."),
            summary: T("Short-duration spring/Zaid pulse crop that fixes atmospheric nitrogen and improves soil structure."),
            soilWater: T("Well-drained loam; irrigate every 10–12 days in warm weather, avoiding water stagnation."),
            keyCare: T("Sow in rows after winter harvest; pick pods as they mature evenly."),
            pestWatch: T("Monitor for pod borers, whiteflies, and powdery mildew in warm/humid pockets.")
        },
        lentil: {
            name: T("Lentil", "मसुरो"),
            tip: T("Sow soon after paddy harvest while the soil is still moist.",
                   "माटोमा चिस्यान हुँदै धान काटेलगत्तै छर्नुहोस्।"),
            summary: T("Winter pulse grown on leftover soil moisture that adds nitrogen and fits well after rice.",
                       "बाँकी चिस्यानमा उम्रने हिउँदे दलहन बाली, जसले माटोमा नाइट्रोजन थप्छ र धानपछि राम्ररी मिल्छ।"),
            soilWater: T("Well-drained loam to clay-loam; usually needs no irrigation, with one light watering at flowering if the soil is dry.",
                         "राम्रो निकास भएको दोमटदेखि चिम्ट्याइलो दोमट माटो; प्रायः सिँचाइ चाहिँदैन, माटो सुख्खा भए फूल फुल्ने बेला एक पटक हल्का सिँचाइ गर्नुहोस्।"),
            keyCare: T("Sow in lines soon after paddy harvest and weed once, about 30 days after sowing.",
                       "धान काटेलगत्तै लाइनमा छर्नुहोस् र छरेको करिब ३० दिनमा एक पटक गोड्नुहोस्।"),
            pestWatch: T("Watch for pod borer, aphids and rust in cool, humid weather.",
                         "चिसो, ओसिलो मौसममा कोसा खाने कीरा, लाही र सिन्दुरे रोग हेर्नुहोस्।")
        },
        millet: {
            name: T("Millet", "कोदो"),
            tip: T("Add compost before planting and weed twice for a better harvest.",
                   "राम्रो उत्पादनका लागि रोप्नुअघि कम्पोस्ट हाल्नुहोस् र दुई पटक गोड्नुहोस्।"),
            summary: T("Hardy hill cereal that grows on poor terrace soil and keeps yielding when rain is uneven.",
                       "कमजोर गराको माटोमा पनि हुने र असमान वर्षामा पनि उत्पादन दिने बलियो पहाडी अन्नबाली।"),
            soilWater: T("Light to medium, well-drained soil; copes with poor, sloping land and needs little irrigation.",
                         "हल्कादेखि मध्यम, राम्रो निकास भएको माटो; कमजोर र भिरालो जमिनमा पनि हुन्छ र थोरै सिँचाइ चाहिन्छ।"),
            keyCare: T("Transplant 4–5 week seedlings, add compost before planting, and weed twice.",
                       "४–५ हप्ताको बेर्ना सार्नुहोस्, रोप्नुअघि कम्पोस्ट हाल्नुहोस्, र दुई पटक गोड्नुहोस्।"),
            pestWatch: T("Watch for blast disease and stem borer in humid weather.",
                         "ओसिलो मौसममा ब्लास्ट रोग र गबारो हेर्नुहोस्।")
        },
        barley: {
            name: T("Barley", "जौ"),
            tip: T("Use clean seed and sow as soon as the soil thaws.",
                   "सफा बीउ प्रयोग गर्नुहोस् र माटो पग्लनासाथ छर्नुहोस्।"),
            summary: T("Hardy cereal for cold, high farms that ripens quickly and needs little water.",
                       "चिसो, अग्ला ठाउँका लागि उपयुक्त बलियो अन्नबाली, जुन चाँडो पाक्छ र थोरै पानी चाहिन्छ।"),
            soilWater: T("Well-drained loam; copes with cold, thin and slightly poor soils with little or no irrigation.",
                         "राम्रो निकास भएको दोमट माटो; चिसो, पातलो र अलि कमजोर माटोमा पनि थोरै वा बिना सिँचाइ हुन्छ।"),
            keyCare: T("Sow in lines as soon as snow melts, weed once early, and harvest when the grain is hard.",
                       "हिउँ पग्लनासाथ लाइनमा छर्नुहोस्, चाँडै एक पटक गोड्नुहोस्, र दाना कडा भएपछि काट्नुहोस्।"),
            pestWatch: T("Look for rust, aphids and loose smut; use clean, healthy seed.",
                         "सिन्दुरे रोग, लाही र कालो (स्मट) रोग हेर्नुहोस्; सफा र स्वस्थ बीउ प्रयोग गर्नुहोस्।")
        },
        buckwheat: {
            name: T("Buckwheat", "फापर"),
            tip: T("Harvest when most seeds turn dark so they do not fall.",
                   "झर्न नदिन धेरैजसो दाना कालो भएपछि काट्नुहोस्।"),
            summary: T("Quick, cold-tolerant crop for high farms, grown for its grain and leafy greens.",
                       "अग्ला ठाउँका लागि चाँडो हुने र चिसो सहने बाली, जसको दाना र सागपात दुवै खाइन्छ।"),
            soilWater: T("Light, well-drained soil; grows even on poor land and usually needs no irrigation.",
                         "हल्का, राम्रो निकास भएको माटो; कमजोर जमिनमा पनि हुन्छ र प्रायः सिँचाइ चाहिँदैन।"),
            keyCare: T("Sow once on a fine seedbed and harvest when most seeds turn dark to avoid shattering.",
                       "मसिनो ब्याडमा एक पटक छर्नुहोस् र झर्न नदिन धेरैजसो दाना कालो भएपछि काट्नुहोस्।"),
            pestWatch: T("Few pests; protect flowers from frost and ripening seed from birds.",
                         "कीरा थोरै लाग्छ; फूललाई तुसारोबाट र पाक्दै गरेको दानालाई चराबाट जोगाउनुहोस्।")
        }
    };

    // ---------- Region data ----------
    // months: 12 entries starting from Baishakh. type = sow | care | harvest | prep
    // crops: which crops to show, with the sowing/harvest window for that region.
    var REGIONS = {
        mountain: {
            name: "Mountain",
            altitude: "Roughly above 2,000 m",
            desc: T("Cold, high farms with one main crop season; potato, barley and buckwheat do well.",
                    "चिसो, अग्ला ठाउँका खेत, जहाँ मुख्य बाली मौसम एउटै हुन्छ; आलु, जौ र फापर राम्रो हुन्छ।"),
            months: [
                { type: "sow", focus: T("Potato & barley sowing", "आलु र जौ रोपाइँ"),
                  note: T("Plant seed potato and sow barley and naked barley as the soil warms, mixing in well-rotted compost.",
                          "माटो तात्दै जाँदा बीउ आलु रोप्नुहोस्, जौ र उवा छर्नुहोस्, र राम्ररी कुहिएको कम्पोस्ट मिसाउनुहोस्।") },
                { type: "sow", focus: T("Buckwheat sowing & vegetable seedlings", "फापर छराइ र तरकारीको बेर्ना"),
                  note: T("Sow buckwheat, transplant vegetable seedlings under light cover, and weed early potato.",
                          "फापर छर्नुहोस्, हल्का ढाकेर तरकारीका बेर्ना सार्नुहोस्, र अगौटे आलु गोड्नुहोस्।") },
                { type: "care", focus: T("Weeding, earthing up & blight watch", "गोडमेल, उकेरा र डढुवा निगरानी"),
                  note: T("Earth up potato, weed barley and buckwheat, and check for late blight during cloudy, wet days.",
                          "आलुमा उकेरा लगाउनुहोस्, जौ र फापर गोड्नुहोस्, र बादल लागेका ओसिला दिनमा पछौटे डढुवा रोग हेर्नुहोस्।") },
                { type: "care", focus: T("Weed control & slope drainage", "झार नियन्त्रण र भिरालो खेतको निकास"),
                  note: T("Keep fields weed-free, clear drains to stop soil washing away on slopes, and cut grass and fodder for winter.",
                          "खेत झारमुक्त राख्नुहोस्, भिरालो खेतमा माटो बग्न नदिन नाली सफा गर्नुहोस्, र हिउँदका लागि घाँस र चारो काटेर राख्नुहोस्।") },
                { type: "harvest", focus: T("Early barley & potato harvest", "अगौटे जौ र आलु कटानी"),
                  note: T("Harvest ripe barley and naked barley, dig early potato, and dry grain well on sunny days.",
                          "पाकेको जौ र उवा काट्नुहोस्, अगौटे आलु खन्नुहोस्, र घमाइलो दिनमा दाना राम्ररी सुकाउनुहोस्।") },
                { type: "harvest", focus: T("Potato & buckwheat harvest", "आलु र फापर कटानी"),
                  note: T("Dig potato before the first frost, cut buckwheat when most seeds turn dark, and sort seed potato for next year.",
                          "पहिलो तुसारो पर्नुअघि आलु खन्नुहोस्, धेरैजसो दाना कालो भएपछि फापर काट्नुहोस्, र आगामी वर्षका लागि बीउ आलु छान्नुहोस्।") },
                { type: "harvest", focus: T("Late harvest & winter wheat sowing", "पछौटे कटानी र हिउँदे गहुँ छराइ"),
                  note: T("Finish harvesting, store grain and potato safely, and sow winter wheat in low, sheltered valleys before the snow.",
                          "कटानी सकेर अन्न र आलु सुरक्षित भण्डारण गर्नुहोस्, र हिउँ पर्नुअघि तल्ला, सुरक्षित उपत्यकामा हिउँदे गहुँ छर्नुहोस्।") },
                { type: "prep", focus: T("Storage & winter preparation", "भण्डारण र हिउँदको तयारी"),
                  note: T("Store seed and grain in dry, rat-proof places, repair terrace walls and tools, and prepare shelter for animals before deep winter.",
                          "बीउ र अन्न सुख्खा, मुसा नछिर्ने ठाउँमा राख्नुहोस्, गराका पर्खाल र औजार मर्मत गर्नुहोस्, र कडा हिउँद आउनुअघि पशुको आश्रय तयार गर्नुहोस्।") },
                { type: "care", focus: T("Snow & frost protection", "हिउँ र तुसारोबाट जोगाउने"),
                  note: T("Protect winter wheat and tunnel vegetables from snow and frost, and check stored potato and seed for rot.",
                          "हिउँदे गहुँ र टनेलका तरकारीलाई हिउँ र तुसारोबाट जोगाउनुहोस्, र भण्डारण गरिएको आलु र बीउ कुहिएको छ कि जाँच्नुहोस्।") },
                { type: "prep", focus: T("Compost making & seed selection", "कम्पोस्ट बनाउने र बीउ छनोट"),
                  note: T("Make and turn compost, select clean seed, and start vegetable nursery beds under plastic tunnels.",
                          "कम्पोस्ट बनाउनुहोस् र पल्टाउनुहोस्, सफा बीउ छान्नुहोस्, र प्लास्टिक टनेलमा तरकारीको ब्याड सुरु गर्नुहोस्।") },
                { type: "prep", focus: T("Terrace repair & field preparation", "गरा मर्मत र खेत तयारी"),
                  note: T("As the snow melts, repair terraces, spread compost, and plough fields ready for spring sowing.",
                          "हिउँ पग्लँदै जाँदा गरा मर्मत गर्नुहोस्, कम्पोस्ट फैलाउनुहोस्, र वसन्तको छराइका लागि खेत जोतेर तयार गर्नुहोस्।") },
                { type: "sow", focus: T("Early potato, barley & maize sowing", "अगौटे आलु, जौ र मकै रोपाइँ"),
                  note: T("Sow barley and plant potato and lower-valley maize as soon as the soil thaws and can be worked.",
                          "माटो पग्लेर काम गर्न मिल्ने हुनासाथ जौ छर्नुहोस्, आलु र तल्ला उपत्यकामा मकै रोप्नुहोस्।") }
            ],
            crops: [
                { id: "potato",    season: "spring",  window: T("Plant Chaitra–Baishakh | Harvest Ashwin–Kartik", "रोपाइँ चैत–बैशाख | कटानी असोज–कात्तिक") },
                { id: "barley",    season: "spring",  window: T("Sow Chaitra–Baishakh | Harvest Bhadra–Ashwin", "छराइ चैत–बैशाख | कटानी भदौ–असोज") },
                { id: "buckwheat", season: "monsoon", window: T("Sow Jestha–Ashadh | Harvest Ashwin", "छराइ जेठ–असार | कटानी असोज") },
                { id: "wheat",     season: "winter",  window: T("Sow Kartik | Harvest Jestha–Ashadh", "छराइ कात्तिक | कटानी जेठ–असार"),
                  tip: T("Sow early in sheltered valleys so it roots before the snow.", "हिउँ पर्नुअघि जरा हाल्न सुरक्षित उपत्यकामा चाँडै छर्नुहोस्।") },
                { id: "maize",     season: "monsoon", window: T("Sow Chaitra–Baishakh | Harvest Ashwin–Kartik", "छराइ चैत–बैशाख | कटानी असोज–कात्तिक"),
                  tip: T("Grow only in low, warm valleys and use early varieties.", "केवल तल्ला, तातो उपत्यकामा लगाउनुहोस् र अगौटे जात प्रयोग गर्नुहोस्।") }
            ]
        },

        hilly: {
            name: "Hilly",
            altitude: "Roughly 600–2,000 m",
            desc: T("Mild, terraced farms where maize, rice, millet and potato are common.",
                    "सुहाउँदो हावापानी र गरा-कान्ला भएका खेत, जहाँ मकै, धान, कोदो र आलु सामान्य बाली हुन्।"),
            months: [
                { type: "harvest", focus: T("Wheat & barley harvest, millet nursery", "गहुँ र जौ कटानी, कोदोको ब्याड"),
                  note: T("Harvest and thresh wheat and barley, weed spring maize, and sow millet and paddy nursery beds.",
                          "गहुँ र जौ काटेर चुट्नुहोस्, वसन्ते मकै गोड्नुहोस्, र कोदो तथा धानको ब्याड राख्नुहोस्।") },
                { type: "sow", focus: T("Paddy & millet nursery, maize earthing up", "धान र कोदोको ब्याड, मकैमा उकेरा"),
                  note: T("Sow paddy and millet nursery beds, earth up maize, and weed and mulch crops before the heavy rain.",
                          "धान र कोदोको ब्याड राख्नुहोस्, मकैमा उकेरा लगाउनुहोस्, र भारी वर्षाअघि बाली गोडमेल तथा मल्चिङ गर्नुहोस्।") },
                { type: "sow", focus: T("Paddy & millet transplanting", "धान र कोदो रोपाइँ"),
                  note: T("Transplant paddy and millet seedlings, sow soybean on field bunds, and keep terrace drains clear.",
                          "धान र कोदोको बेर्ना सार्नुहोस्, आलीमा भटमास छर्नुहोस्, र गराका निकास नाली सफा राख्नुहोस्।") },
                { type: "care", focus: T("Weeding, earthing up & pest watch", "गोडमेल, उकेरा र कीरा निगरानी"),
                  note: T("Weed and earth up maize and millet, dig early potato in higher areas, and keep terrace drains free of mud.",
                          "मकै र कोदो गोडेर उकेरा लगाउनुहोस्, माथिल्लो ठाउँमा अगौटे आलु खन्नुहोस्, र गराका नाली माटोले नपुरिऊन् भनी सफा राख्नुहोस्।") },
                { type: "harvest", focus: T("Maize harvest & grain-filling care", "मकै भित्र्याउने र दाना भर्ने बेलाको स्याहार"),
                  note: T("Harvest mature maize cobs and dry them on racks, and keep paddy and millet fields free of weeds.",
                          "पाकेका मकैका घोगा भित्र्याएर ढकमा सुकाउनुहोस्, र धान तथा कोदोको खेत झारमुक्त राख्नुहोस्।") },
                { type: "prep", focus: T("Seedbeds & Rabi field preparation", "ब्याड र हिउँदे बालीको खेत तयारी"),
                  note: T("Finish the maize harvest, prepare terraces for mustard and wheat, make compost, and arrange seed for the winter crops.",
                          "मकै भित्र्याइसक्नुहोस्, तोरी र गहुँका लागि गरा तयार गर्नुहोस्, कम्पोस्ट बनाउनुहोस्, र हिउँदे बालीका बीउ जुटाउनुहोस्।") },
                { type: "harvest", focus: T("Paddy & millet harvest, early Rabi sowing", "धान र कोदो कटानी, हिउँदे बालीको अगौटे छराइ"),
                  note: T("Harvest and dry paddy and millet, then sow mustard, lentil and early wheat while the soil still holds moisture.",
                          "धान र कोदो काटेर सुकाउनुहोस्, अनि माटोमा चिस्यान हुँदै तोरी, मसुरो र अगौटे गहुँ छर्नुहोस्।") },
                { type: "sow", focus: T("Wheat & barley sowing", "गहुँ र जौ छराइ"),
                  note: T("Sow wheat and barley in lines on prepared terraces and start winter vegetables.",
                          "तयार गरिएका गरामा गहुँ र जौ लाइनमा छर्नुहोस् र हिउँदे तरकारी सुरु गर्नुहोस्।") },
                { type: "care", focus: T("Frost cover & winter weeding", "तुसारोबाट बचाउने र हिउँदे गोडमेल"),
                  note: T("Weed wheat and mustard, protect nursery beds from frost, water only if the soil is very dry, and turn compost heaps.",
                          "गहुँ र तोरी गोड्नुहोस्, ब्याडलाई तुसारोबाट जोगाउनुहोस्, माटो धेरै सुख्खा भए मात्र सिँचाइ गर्नुहोस्, र कम्पोस्ट पल्टाउनुहोस्।") },
                { type: "prep", focus: T("Compost spreading & seed potato", "कम्पोस्ट फैलाउने र बीउ आलु तयारी"),
                  note: T("Spread compost on terraces, prepare seed potato and maize land, and repair terrace walls and irrigation channels.",
                          "गरामा कम्पोस्ट फैलाउनुहोस्, बीउ आलु र मकैको जमिन तयार गर्नुहोस्, र गराका पर्खाल तथा सिँचाइ कुलो मर्मत गर्नुहोस्।") },
                { type: "sow", focus: T("Spring potato & maize sowing", "वसन्ते आलु र मकै रोपाइँ"),
                  note: T("Plant seed potato on ridges, start sowing maize as the soil warms, and harvest mustard.",
                          "डिलमा बीउ आलु रोप्नुहोस्, माटो तात्दै जाँदा मकै छर्न सुरु गर्नुहोस्, र तोरी काट्नुहोस्।") },
                { type: "sow", focus: T("Main maize sowing", "मुख्य मकै छराइ"),
                  note: T("Sow maize in lines with compost, plant ginger and turmeric in low, warm hills, and keep the soil moist for even sprouting.",
                          "लाइनमा कम्पोस्टसहित मकै छर्नुहोस्, तल्ला तातो पहाडमा अदुवा र बेसार रोप्नुहोस्, र बराबर उम्रिन माटोमा चिस्यान कायम राख्नुहोस्।") }
            ],
            crops: [
                { id: "maize",   season: "monsoon", window: T("Sow Falgun–Chaitra | Harvest Bhadra–Ashwin", "छराइ फागुन–चैत | कटानी भदौ–असोज") },
                { id: "paddy",   season: "monsoon", window: T("Nursery Baishakh–Jestha | Transplant Ashadh | Harvest Kartik", "ब्याड बैशाख–जेठ | रोपाइँ असार | कटानी कात्तिक") },
                { id: "millet",  season: "monsoon", window: T("Nursery Baishakh–Jestha | Transplant Ashadh | Harvest Kartik–Mangsir", "ब्याड बैशाख–जेठ | रोपाइँ असार | कटानी कात्तिक–मंसिर") },
                { id: "wheat",   season: "winter",  window: T("Sow Kartik–Mangsir | Harvest Baishakh", "छराइ कात्तिक–मंसिर | कटानी बैशाख") },
                { id: "potato",  season: "spring",  window: T("Plant Magh–Falgun | Harvest Ashadh–Shrawan", "रोपाइँ माघ–फागुन | कटानी असार–साउन") },
                { id: "mustard", season: "winter",  window: T("Sow Ashwin–Kartik | Harvest Magh–Falgun") }
            ]
        },

        terai: {
            name: "Terai",
            altitude: "Roughly below 600 m",
            desc: T("Warm, flat plains with irrigation, where rice, wheat, maize and lentil grow well.",
                    "सिँचाइ सुविधा भएका तातो, समथर मैदान, जहाँ धान, गहुँ, मकै र मसुरो राम्रो हुन्छ।"),
            months: [
                { type: "prep", focus: T("Summer ploughing & seedbed prep", "गर्मीको जोताइ र ब्याड तयारी"),
                  note: T("Plough deeply after the wheat harvest, spread compost, fix bunds and canals, and arrange seed for paddy and maize.",
                          "गहुँ काटेपछि गहिरो जोत्नुहोस्, कम्पोस्ट छर्नुहोस्, आली र कुलो मर्मत गर्नुहोस्, र धान तथा मकैको बीउ जुटाउनुहोस्।") },
                { type: "sow", focus: T("Monsoon maize & paddy nursery"),
                  note: T("Sow rainfed maize, prepare paddy nursery beds, weed/mulch crops, and repair field bunds.") },
                { type: "sow", focus: T("Paddy transplant & soybean sowing"),
                  note: T("Transplant 20–25 day paddy seedlings, sow soybean/groundnut, and keep maize drainage clear.") },
                { type: "care", focus: T("Paddy weeding, topdressing & pest watch"),
                  note: T("Perform timely paddy weeding and split nitrogen care; monitor monsoon pests and standing water.") },
                { type: "harvest", focus: T("Early maize harvest & panicle care"),
                  note: T("Harvest mature monsoon maize cobs, maintain paddy moisture at panicle stage, and prep Rabi fields.") },
                { type: "sow", focus: T("Early mustard/veg sow & early harvest"),
                  note: T("Sow early winter vegetables/mustard, gradually drain paddy for grain filling, and harvest early varieties.") },
                { type: "harvest", focus: T("Main paddy harvest & Rabi sowing"),
                  note: T("Harvest ripe paddy, dry grains properly, and sow winter mustard, lentils, chickpea, and potato.") },
                { type: "sow", focus: T("Wheat sowing & winter crop care"),
                  note: T("Sow main winter wheat and barley, thin mustard rows, and inspect winter irrigation channels.") },
                { type: "care", focus: T("Wheat CRI water, potato & mustard care"),
                  note: T("Provide wheat CRI irrigation (~21 days), earth up potato ridges, watch for blight/aphids, and harvest greens.") },
                { type: "care", focus: T("Winter irrigation, frost & early harvest"),
                  note: T("Give timely winter irrigation, protect crops from cold/frost, and harvest early potato and winter greens.") },
                { type: "harvest", focus: T("Mustard harvest & spring veg sowing"),
                  note: T("Harvest mature mustard pods, irrigate wheat during booting/heading, and sow early spring vegetables.") },
                { type: "harvest", focus: T("Wheat harvest & Zaid crop sowing"),
                  note: T("Harvest and dry ripe wheat/lentils, sow mung bean and Zaid vegetables, and service irrigation pumps.") }
            ],
            crops: [
                { id: "paddy",   season: "monsoon", window: T("Nursery Jestha–Ashadh | Transplant Ashadh | Harvest Kartik") },
                { id: "wheat",   season: "winter",  window: T("Sow Kartik–Mangsir | Harvest Chaitra", "छराइ कात्तिक–मंसिर | कटानी चैत") },
                { id: "maize",   season: "monsoon", window: T("Sow Jestha–Ashadh | Harvest Bhadra–Ashwin") },
                { id: "mustard", season: "winter",  window: T("Sow Ashwin–Kartik | Harvest Magh–Falgun") },
                { id: "lentil",  season: "winter",  window: T("Sow Kartik | Harvest Falgun–Chaitra", "छराइ कात्तिक | कटानी फागुन–चैत") },
                { id: "potato",  season: "winter",  window: T("Plant Kartik–Mangsir | Harvest Magh–Falgun") },
                { id: "mung",    season: "spring",  window: T("Sow Falgun–Chaitra | Harvest Jestha–Ashadh") }
            ]
        }
    };

    // ---------- State ----------
    var regionKey = "hilly";
    var monthIdx = currentNepaliMonth();
    var selectedCropId = null;
    var activeSeason = "all";

    // Rough guess of today's Nepali month (months start around the 14th-17th)
    function currentNepaliMonth() {
        var d = new Date();
        var idx = (d.getMonth() - 3) + (d.getDate() >= 15 ? 0 : -1);
        return ((idx % 12) + 12) % 12;
    }

    try {
        var fromUrl = new URLSearchParams(location.search).get("region");
        var saved = fromUrl || localStorage.getItem("ks-region");
        if (saved && REGIONS[saved]) regionKey = saved;
    } catch (e) {}

    function $(id) { return document.getElementById(id); }
    function region() { return REGIONS[regionKey]; }

    function cropsForRegion() {
        return region().crops.map(function (c) {
            var base = CROPS[c.id];
            return {
                id: c.id, name: base.name, season: c.season, label: SEASON_LABEL[c.season],
                window: c.window, tip: c.tip || base.tip, summary: base.summary,
                soilWater: base.soilWater, keyCare: base.keyCare, pestWatch: base.pestWatch
            };
        });
    }

    function filteredCrops() {
        var q = $("hpCropSearch").value.trim().toLowerCase();
        return cropsForRegion().filter(function (c) {
            var seasonOk = activeSeason === "all" || c.season === activeSeason;
            var textOk = !q || [c.name, c.window, c.tip, c.label, c.summary, c.soilWater, c.keyCare, c.pestWatch]
                .join(" ").toLowerCase().indexOf(q) !== -1;
            return seasonOk && textOk;
        });
    }

    // ---------- Rendering ----------
    function renderRegionBar() {
        document.querySelectorAll("#calendar-section .hp-region-btn").forEach(function (b) {
            b.setAttribute("aria-pressed", b.getAttribute("data-region") === regionKey ? "true" : "false");
        });
        $("hpRegionDesc").textContent = region().desc;
        $("hpRegionPill").textContent = "Region: " + region().name;
    }

    function renderMonths() {
        var info = MONTHS[monthIdx];
        var data = region().months;
        $("hpTopMonth").textContent = info.name;
        $("hpTopSeason").textContent = info.period;
        $("hpSeasonPill").textContent = info.season;

        var grid = $("hpAllMonthsGrid");
        grid.innerHTML = "";
        MONTHS.forEach(function (m, i) {
            var d = data[i];
            var card = document.createElement("button");
            card.type = "button";
            card.className = "hp-mini-month m-" + d.type + (i === monthIdx ? " active" : "");
            card.setAttribute("aria-pressed", i === monthIdx ? "true" : "false");
            card.onclick = function () { monthIdx = i; renderAll(); };
            card.innerHTML =
                '<div class="hp-mini-head">' +
                    '<span class="hp-mini-name">' + m.name + '</span>' +
                    '<span class="hp-mini-en">' + m.period + '</span>' +
                '</div>' +
                '<span class="hp-mini-tag">' + TYPE_LABEL[d.type] + '</span>' +
                '<div class="hp-mini-focus">' + d.focus + '</div>';
            grid.appendChild(card);
        });

        var cur = data[monthIdx];
        var detail = $("hpDayDetail");
        detail.className = "hp-day-detail d-" + cur.type;
        detail.innerHTML =
            '<span class="hp-mini-tag hp-detail-tag">' + TYPE_LABEL[cur.type] + '</span>' +
            '<h4>' + info.name + " (" + info.period + ") — " + cur.focus + '</h4>' +
            '<p>' + cur.note + '</p>';
    }

    function renderCropDetail() {
        var list = filteredCrops();
        var selector = $("hpCropSelector");
        var card = $("hpCropDetailCard");
        selector.innerHTML = "";

        if (!list.length) {
            card.innerHTML = '<p class="hp-crop-detail-summary">No individual crop matches the current filter or search.</p>';
            return;
        }
        if (!list.some(function (c) { return c.id === selectedCropId; })) selectedCropId = list[0].id;

        list.forEach(function (c) {
            var b = document.createElement("button");
            b.type = "button";
            b.className = "hp-crop-pill-btn" + (c.id === selectedCropId ? " active" : "");
            b.textContent = c.name;
            b.onclick = function () { selectedCropId = c.id; renderCropDetail(); renderCropFeed(); };
            selector.appendChild(b);
        });

        var a = list.filter(function (c) { return c.id === selectedCropId; })[0] || list[0];
        card.innerHTML =
            '<div class="hp-crop-detail-card">' +
                '<div class="hp-crop-detail-top">' +
                    '<h4 class="hp-crop-detail-title">' + a.name + '</h4>' +
                    '<span class="hp-badge b-' + a.season + '">' + a.label + '</span>' +
                '</div>' +
                '<p class="hp-crop-detail-summary">' + a.summary + '</p>' +
                '<div class="hp-crop-specs">' +
                    '<div class="hp-spec-box"><span class="hp-spec-label">Calendar Window</span><span class="hp-spec-val">' + a.window + '</span></div>' +
                    '<div class="hp-spec-box"><span class="hp-spec-label">Soil &amp; Irrigation</span><span class="hp-spec-val">' + a.soilWater + '</span></div>' +
                    '<div class="hp-spec-box"><span class="hp-spec-label">Key Field Care</span><span class="hp-spec-val">' + a.keyCare + '</span></div>' +
                    '<div class="hp-spec-box"><span class="hp-spec-label">Pest &amp; Disease Watch</span><span class="hp-spec-val">' + a.pestWatch + '</span></div>' +
                '</div>' +
            '</div>';
    }

    function renderCropFeed() {
        var list = filteredCrops();
        var feed = $("hpCropFeed");
        feed.innerHTML = "";
        if (!list.length) {
            feed.innerHTML = '<p class="hp-meta-line">No matching crops found for this filter.</p>';
            return;
        }
        list.forEach(function (c) {
            var div = document.createElement("div");
            div.className = "hp-schedule-item" + (c.id === selectedCropId ? " selected-crop" : "");
            div.onclick = function () { selectedCropId = c.id; renderCropDetail(); renderCropFeed(); };
            div.innerHTML =
                '<div class="hp-item-head">' +
                    '<span class="hp-crop-title">' + c.name + '</span>' +
                    '<span class="hp-badge b-' + c.season + '">' + c.label + '</span>' +
                '</div>' +
                '<div class="hp-meta-line"><strong>' + c.window + '</strong></div>' +
                '<div class="hp-meta-line">' + c.tip + '</div>';
            feed.appendChild(div);
        });
    }

    function renderAll() {
        renderRegionBar();
        renderMonths();
        renderCropDetail();
        renderCropFeed();
    }

    // ---------- Events ----------
    document.querySelectorAll("#calendar-section .hp-region-btn").forEach(function (b) {
        b.addEventListener("click", function () {
            regionKey = b.getAttribute("data-region");
            try { localStorage.setItem("ks-region", regionKey); } catch (e) {}
            renderAll();
        });
    });

    document.querySelectorAll("#calendar-section .hp-tab-btn").forEach(function (b) {
        b.addEventListener("click", function () {
            activeSeason = b.getAttribute("data-season");
            document.querySelectorAll("#calendar-section .hp-tab-btn").forEach(function (x) { x.classList.remove("active"); });
            b.classList.add("active");
            renderCropDetail();
            renderCropFeed();
        });
    });

    $("hpCropSearch").addEventListener("input", function () { renderCropDetail(); renderCropFeed(); });
    $("hpPrevMonth").addEventListener("click", function () { monthIdx = (monthIdx + 11) % 12; renderAll(); });
    $("hpNextMonth").addEventListener("click", function () { monthIdx = (monthIdx + 1) % 12; renderAll(); });

    renderAll();

    // Whole-year plan for the selected region (used by js/plan.js)
    window.ksYearPlan = function () {
        var ne = document.documentElement.lang === "ne";
        function t(s) { return ne && NE[s] ? NE[s] : s; }
        var now = new Date();
        return region().months.map(function (m, i) {
            var d = new Date(now.getFullYear(), 3 + i, 15);  // Nepali months start around the 15th
            while (d < new Date(now.getFullYear(), now.getMonth() - 1, 15)) d.setFullYear(d.getFullYear() + 1);
            return { date: d, title: t(MONTHS[i].name) + ": " + t(m.focus), note: t(m.note) };
        }).sort(function (a, b) { return a.date - b.date; });
    };
})();
