// KhetiSathi crops page: 34-crop bilingual dataset and application logic.
// Image paths are relative to crops/crops.html (hence the ../images/ prefix).
    const state = {
      currentPage: 'directory', // 'directory' | 'detail'
      langMode: 'both',         // 'both' | 'en' | 'ne'
      searchQuery: '',
      selectedCategory: '',
      selectedSeason: '',
      activeCropId: 'rice',
      activeTab: 'overview'
    };

    const CATEGORY_META = {
      "Cereals": { en: "Cereals", ne: "अन्नबाली" },
      "Vegetables": { en: "Vegetables", ne: "तरकारीबाली" },
      "Leafy Vegetables": { en: "Leafy Vegetables", ne: "सागपात" },
      "Roots & Tubers": { en: "Roots & Tubers", ne: "कन्दमूल" },
      "Pulses": { en: "Pulses", ne: "दलहन बाली" },
      "Oilseeds": { en: "Oilseeds", ne: "तेलहन बाली" }
    };

    const SEASON_META = {
      "Spring": { en: "Spring", ne: "वसन्त" },
      "Summer": { en: "Summer", ne: "ग्रीष्म" },
      "Monsoon": { en: "Monsoon", ne: "वर्षा" },
      "Autumn": { en: "Autumn", ne: "शरद" },
      "Winter": { en: "Winter", ne: "हिउँद" }
    };

    const ZONE_META = {
      "Terai": { en: "Terai", ne: "तराई" },
      "Mid-Hills": { en: "Mid-Hills", ne: "मध्यपहाड" },
      "High Hills": { en: "High Hills", ne: "उच्च पहाड" }
    };

    /**
     * Authentic Wikimedia Commons crop photographs paired with a custom organic SVG pattern generator
     * so every single one of the 34 cards has a full-bleed organic crop background.
     */
    // Photos are loaded from each crop's Wikipedia article (needs internet).
    // To use your own picture, add its path in MY_PHOTOS, e.g. "rice": "../images/crops/rice.jpg"
    const MY_PHOTOS = {};
    const WIKI_TITLES = {"rice": "Rice", "maize": "Maize", "wheat": "Wheat", "millet": "Eleusine coracana", "potato": "Potato", "tomato": "Tomato", "lentil": "Lentil", "mustard": "Rapeseed", "eggplant": "Eggplant", "chili": "Chili pepper", "cucumber": "Cucumber", "okra": "Okra", "green-beans": "Green bean", "pumpkin": "Pumpkin", "bitter-gourd": "Momordica charantia", "bottle-gourd": "Calabash", "sweet-corn": "Sweet corn", "cauliflower": "Cauliflower", "cabbage": "Cabbage", "broccoli": "Broccoli", "carrot": "Carrot", "beetroot": "Beetroot", "radish": "Radish", "turnip": "Turnip", "onion": "Onion", "garlic": "Garlic", "spinach": "Spinach", "mustard-greens": "Brassica juncea", "fenugreek": "Fenugreek", "lettuce": "Lettuce", "amaranth": "Amaranth", "taro": "Taro", "sweet-potato": "Sweet potato", "yam": "Yam (vegetable)"};
    const LOCAL_ART = {"tomato": "../images/crops/tomato.svg", "potato": "../images/crops/potato.svg", "rice": "../images/crops/rice.svg", "mustard": "../images/crops/mustard.svg", "lentil": "../images/crops/lentil.svg", "millet": "../images/crops/millet.svg", "maize": "../images/crops/maize.svg", "wheat": "../images/crops/wheat.svg"};
    const CROP_PHOTO_URLS = Object.assign({}, LOCAL_ART, MY_PHOTOS);

    async function loadCropPhotos() {
      try {
        const url = 'https://en.wikipedia.org/w/api.php?action=query&format=json&origin=*&redirects=1&prop=pageimages&piprop=thumbnail&pithumbsize=800&pilimit=50&titles='
          + encodeURIComponent(Object.values(WIKI_TITLES).join('|'));
        const q = (await (await fetch(url)).json()).query;
        const moved = {};
        [...(q.normalized || []), ...(q.redirects || [])].forEach(r => moved[r.from] = r.to);
        const thumbs = {};
        Object.values(q.pages).forEach(p => { if (p.thumbnail) thumbs[p.title] = p.thumbnail.source; });
        for (const [id, title] of Object.entries(WIKI_TITLES)) {
          let t = title;
          while (moved[t]) t = moved[t];
          if (thumbs[t] && !MY_PHOTOS[id]) CROP_PHOTO_URLS[id] = thumbs[t];
        }
        if (state.currentPage === 'detail') renderCropDetail(state.activeCropId);
        else renderDirectory();
      } catch (e) { console.warn('Crop photos could not load', e); }
    }

    function buildOrganicCropSvg(crop) {
      const palettes = {
        "Cereals": { c1: "#b45309", c2: "#eab308", c3: "#fef08a", leaf: "#4d7c0f" },
        "Vegetables": { c1: "#15803d", c2: "#22c55e", c3: "#bbf7d0", leaf: "#166534" },
        "Leafy Vegetables": { c1: "#0f766e", c2: "#10b981", c3: "#a7f3d0", leaf: "#065f46" },
        "Roots & Tubers": { c1: "#9a3412", c2: "#ea580c", c3: "#fed7aa", leaf: "#3f6212" },
        "Pulses": { c1: "#3f6212", c2: "#84cc16", c3: "#ecfccb", leaf: "#14532d" },
        "Oilseeds": { c1: "#a16207", c2: "#facc15", c3: "#fef9c3", leaf: "#365314" }
      };
      const p = palettes[crop.category] || palettes["Vegetables"];
      const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 500">
        <defs>
          <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="${p.c1}"/>
            <stop offset="55%" stop-color="${p.c2}"/>
            <stop offset="100%" stop-color="${p.c3}"/>
          </linearGradient>
        </defs>
        <rect width="400" height="500" fill="url(#bg)"/>
        <g opacity="0.28" fill="${p.leaf}">
          <path d="M-20 120 C80 40, 180 60, 240 160 C160 190, 60 180, -20 120 Z"/>
          <path d="M420 210 C310 140, 210 170, 160 270 C240 300, 340 280, 420 210 Z"/>
          <path d="M-10 380 C90 300, 200 320, 260 420 C170 450, 70 440, -10 380 Z"/>
          <circle cx="310" cy="95" r="58"/>
          <circle cx="95" cy="260" r="68"/>
          <circle cx="300" cy="410" r="74"/>
        </g>
        <g opacity="0.22" stroke="#ffffff" stroke-width="2.5" fill="none">
          <path d="M40 480 Q130 310 90 120 T160 10"/>
          <path d="M330 490 Q260 320 310 150 T250 15"/>
        </g>
      </svg>`;
      return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
    }

    function bi(en, ne, opts = {}) {
      const { inline = false, neClass = "text-agri-primary font-medium" } = opts;
      if (state.langMode === 'en') return `<span>${en}</span>`;
      if (state.langMode === 'ne') return `<span class="${neClass}">${ne}</span>`;
      if (inline) return `<span>${en} <span class="${neClass}">(${ne})</span></span>`;
      return `<span class="block text-gray-800">${en}</span><span class="block mt-1 ${neClass}">${ne}</span>`;
    }

    function makeCrop(c) {
      return {
        id: c.id,
        en: c.en,
        ne: c.ne,
        roman: c.roman,
        sci: c.sci,
        icon: c.icon,
        category: c.category,
        seasons: c.seasons,
        zones: c.zones,
        varieties: c.varieties,
        descEn: c.descEn,
        descNe: c.descNe,
        waterEn: c.waterEn,
        waterNe: c.waterNe,
        rootEn: c.rootEn,
        rootNe: c.rootNe,
        phEn: c.phEn || "6.0 – 6.8",
        tempEn: c.tempEn,
        tempNe: c.tempNe,
        soilEn: c.soilEn,
        soilNe: c.soilNe,
        plantEn: c.plantEn,
        plantNe: c.plantNe,
        harvestEn: c.harvestEn,
        harvestNe: c.harvestNe,
        seedSpacingEn: c.seedSpacingEn,
        seedSpacingNe: c.seedSpacingNe,
        fymHa: c.fymHa,
        npkHa: c.npkHa,
        ropaniDoseEn: c.ropaniDoseEn,
        ropaniDoseNe: c.ropaniDoseNe,
        diseases: c.diseases,
        stages: c.stages || [
          {
            tEn: "1. Land Prep & Basal Fertilizing (2–3 weeks before planting)",
            tNe: "१. जग्गा तयारी र आधार मल (रोप्नु २–३ हप्ता अघि)",
            dEn: `Plough well, incorporate well-rotted FYM (${c.fymHa}), and apply all DAP, all MOP, and half of Urea at planting.`,
            dNe: `माटो राम्ररी जोती पाकेको गोठे मल (${c.fymHa}) मिलाउने र रोप्ने बेला पूरा डीएपी, पूरा पोटास र आधा युरिया हाल्ने।`
          },
          {
            tEn: "2. Sowing / Transplanting & Establishment",
            tNe: "२. बीउ छर्ने / बेर्ना सार्ने र जरा समात्ने चरण",
            dEn: `Plant during ${c.plantEn}. Maintain moisture without waterlogging.`,
            dNe: `${c.plantNe} मा रोपाइँ/छराइ गर्ने। पानी जम्न नदिई चिस्यान जोगाउने।`
          },
          {
            tEn: "3. Vegetative Growth & Top-Dressing (~30 & 50–60 DAP)",
            tNe: "३. बोट वृद्धि र युरिया टपड्रेस (रोपेको ३० र ५०–६० दिनमा)",
            dEn: "Weed lightly, top-dress remaining Urea in two splits (earlier for short leafy/root crops), and water afterwards.",
            dNe: "गोडमेल गरी बाँकी युरिया दुई भागमा टपड्रेस गर्ने (छोटो अवधिको साग/मूलामा छिटो) र सिँचाइ गर्ने।"
          },
          {
            tEn: "4. Flowering, Bulking & Harvesting",
            tNe: "४. फूल/फल/कन्द विकास र बाली भित्र्याउने",
            dEn: `Ensure steady moisture (${c.waterEn}). Harvest during ${c.harvestEn}.`,
            dNe: `नियमित चिस्यान (${c.waterNe}) कायम राख्ने र ${c.harvestNe} मा बाली टिप्ने/खन्ने।`
          }
        ],
        yieldEn: c.yieldEn,
        yieldNe: c.yieldNe,
        storageEn: c.storageEn,
        storageNe: c.storageNe,
        faqs: c.faqs
      };
    }

    /**
     * COMPLETE 34-CROP DATASET
     */
    const CROPS_DATA = [
      makeCrop({
        id: "rice", en: "Rice (Paddy)", ne: "धान", roman: "Dhaan", sci: "Oryza sativa L.", icon: "🌾",
        category: "Cereals", seasons: ["Monsoon", "Spring"], zones: ["Terai", "Mid-Hills", "High Hills"],
        varieties: "Sabitri, Radha-4, Hardinath-1 (Terai); Khumal-4, Khumal-10 (Mid-Hills); Chandannath-1, Jumli Marshi (High Hills)",
        descEn: "Nepal's primary staple cereal grown from Terai plains up to high-altitude valleys like Jumla.",
        descNe: "तराईको समथर फाँटदेखि जुम्लाको उच्च पहाडी उपत्यकासम्म खेती गरिने नेपालको प्रमुख खाद्यान्न बाली।",
        waterEn: "High (2–5 cm standing water)", waterNe: "उच्च (२–५ से.मी. जमेको पानी)",
        rootEn: "20–30 cm (Puddled bunded field)", rootNe: "२०–३० से.मी. (आली बाँधिएको हिलो खेत)",
        phEn: "5.5 – 6.8", tempEn: "20°C – 35°C (15°–25°C cold-tolerant in High Hills)", tempNe: "२०°–३५° से. (उच्च पहाडमा १५°–२५° से.)",
        soilEn: "Clayey loam to silty loam with good water retention.", soilNe: "पानी अड्याउन सक्ने चिम्टाइलो दोमट वा पाँगो माटो।",
        plantEn: "Main (Barkhe): Ashadh–Shrawan | Spring (Chaite): Chaitra", plantNe: "बर्खे: असार–श्रावण | चैते: चैत",
        harvestEn: "Main: Kartik–Mangsir | Spring: Ashadh", harvestNe: "बर्खे: कार्तिक–मंसिर | चैते: असार",
        seedSpacingEn: "Seed rate: 40–50 kg/ha (2–2.5 kg/ropani). Spacing: 20 × 15–20 cm (2–3 seedlings/hill).",
        seedSpacingNe: "बीउ दर: ४०–५० के.जी./हेक्टर (२–२.५ के.जी./रोपनी)। दूरी: २० × १५–२० से.मी. (२–३ बेर्ना/गाँज)।",
        fymHa: "6–10 t/ha", npkHa: "100-30-30 kg/ha (Irrigated)",
        ropaniDoseEn: "FYM 300–500 kg · Urea ~9.5 kg · DAP ~3.3 kg · MOP ~2.5 kg (plus 1 kg Zinc Sulphate if Khaira occurs)",
        ropaniDoseNe: "गोठे मल ३००–५०० के.जी. · युरिया ~९.५ के.जी. · डीएपी ~३.३ के.जी. · पोटास ~२.५ के.जी.",
        diseases: [
          {
            nameEn: "Rice Blast (मरुवा रोग)", nameNe: "मरुवा रोग (Pyricularia oryzae)",
            partsEn: "Leaves, nodes & panicle neck", partsNe: "पात, आँख्ला र बालाको घाँटी",
            symEn: "Diamond-shaped gray-centered spots on leaves; blackened rot at panicle neck causing white empty heads.",
            symNe: "पातमा आँखा आकारका खरानी रङको बीच भाग भएका थोप्ला; बालाको घाँटी कालो भई कुहिने र बाला पोकटा हुने।",
            ctrlEn: "Use resistant varieties (Sabitri, Khumal-4, Radha-4), split Urea doses, burn diseased straw; consult AKC for Tricyclazole.",
            ctrlNe: "अवरोधक जात (सावित्री, खुमल–४) लगाउने, युरिया एकैपटक धेरै नहाल्ने; कृषि ज्ञान केन्द्रको सल्लाहमा ट्राइसाइक्लाजोल प्रयोग गर्ने।"
          },
          {
            nameEn: "Bacterial Leaf Blight (पात डढुवा)", nameNe: "पात डढुवा रोग (Xanthomonas oryzae)",
            partsEn: "Leaf tips & margins", partsNe: "पातको टुप्पा र किनारा",
            symEn: "Water-soaked yellow-orange stripes from leaf tips drying into straw-colored wavy margins.",
            symNe: "पातको टुप्पा र किनाराबाट पानी भिजेजस्तो पहेँलो–सुन्तला धर्सा सुरु भई पराल रङको भएर सुक्ने।",
            ctrlEn: "Do not clip seedling tips at transplanting; drain field temporarily and stop Urea top-dressing.",
            ctrlNe: "रोप्दा बेर्नाको टुप्पा नचुँडाउने; खेतको पानी अस्थायी रूपमा कटाउने र युरिया टपड्रेस रोक्ने।"
          }
        ],
        yieldEn: "Estimated 3.5 – 5.5 t/ha (175 – 275 kg/ropani) under improved management.",
        yieldNe: "अनुमानित ३.५ – ५.५ टन/हेक्टर (१७५ – २७५ के.जी./रोपनी) उन्नत व्यवस्थापनमा।",
        storageEn: "Sun-dry grains to 12–13% moisture; store in airtight bins or Super Grain Bags.",
        storageNe: "दानालाई १२–१३% चिस्यान रहने गरी घाममा सुकाई हावा नछिर्ने भकारी वा सुपर ग्रेन ब्यागमा राख्ने।",
        faqs: [
          { qEn: "Why do rice leaves turn rusty brown 2–3 weeks after transplanting?", qNe: "रोपेको २–३ हप्तामा धानको पात खैरो किन हुन्छ?", aEn: "Usually Zinc deficiency (Khaira). Drain water briefly and apply Zinc Sulphate as advised by AKC.", aNe: "प्रायः जिङ्क तत्वको कमी (खैरा रोग) ले हुन्छ। पानी कटाई कृषि ज्ञान केन्द्रको सल्लाहमा जिङ्क सल्फेट हाल्नुहोस्।" }
        ]
      }),

      makeCrop({
        id: "maize", en: "Maize (Corn)", ne: "मकै", roman: "Makai", sci: "Zea mays L.", icon: "🌽",
        category: "Cereals", seasons: ["Spring", "Summer", "Winter"], zones: ["Terai", "Mid-Hills", "High Hills"],
        varieties: "Manakamana-3, Manakamana-4, Deuti (Mid-Hills); Rampur Composite, Arun-2, Rampur Hybrid-10 (Terai); Ganesh-1 (High Hills)",
        descEn: "Second most important cereal in Nepal and primary staple across the Mid-Hills.",
        descNe: "नेपालको दोस्रो प्रमुख खाद्यान्न बाली तथा मध्यपहाडको मुख्य आधार बाली।",
        waterEn: "Moderate (Critical at knee-high, tasseling & silking)", waterNe: "मध्यम (घुँडासम्म आउँदा, धानचमर र जुँगा निस्कँदा)",
        rootEn: "50–75 cm (Well-drained soil)", rootNe: "५०–७५ से.मी. (पानी नजम्ने माटो)",
        phEn: "5.8 – 7.0", tempEn: "18°C – 32°C", tempNe: "१८°–३२° से.",
        soilEn: "Deep, fertile, well-drained sandy loam to silt loam.", soilNe: "गहिरो, मलिलो र पानी नजम्ने बलौटे दोमट माटो।",
        plantEn: "Mid-Hills: Falgun–Baisakh | Terai Winter: Ashoj–Kartik | Spring: Magh–Falgun", plantNe: "मध्यपहाड: फागुन–बैशाख | तराई हिउँदे: असोज–कार्तिक | वसन्ते: माघ–फागुन",
        harvestEn: "Mid-Hills: Shrawan–Bhadra | Terai Winter: Chaitra–Baisakh", harvestNe: "मध्यपहाड: श्रावण–भदौ | तराई हिउँदे: चैत–बैशाख",
        seedSpacingEn: "Seed rate: 20–25 kg/ha (1.0–1.25 kg/ropani). Spacing: 75 × 25 cm.",
        seedSpacingNe: "बीउ दर: २०–२५ के.जी./हेक्टर (१.०–१.२५ के.जी./रोपनी)। दूरी: ७५ × २५ से.मी.।",
        fymHa: "10–15 t/ha", npkHa: "120-60-40 kg/ha",
        ropaniDoseEn: "FYM 500–750 kg · Urea ~10.5 kg · DAP ~6.5 kg · MOP ~3.3 kg",
        ropaniDoseNe: "गोठे मल ५००–७५० के.जी. · युरिया ~१०.५ के.जी. · डीएपी ~६.५ के.जी. · पोटास ~३.३ के.जी.",
        diseases: [
          {
            nameEn: "Fall Armyworm (अमेरिकी फौजी कीरा)", nameNe: "अमेरिकी फौजी कीरा (Spodoptera frugiperda)",
            partsEn: "Whorl leaves & developing cobs", partsNe: "गुभोका पात र कलिलो घोगा",
            symEn: "Ragged window-pane holes in whorl leaves with sawdust-like frass inside the funnel.",
            symNe: "मकैको गुभोको पातमा ठूला प्वाल र गुभोभित्र काठको धुलोजस्तो विष्टा देखिने।",
            ctrlEn: "Scout early; apply neem-based biopesticide (Azadirachtin), whorl sand/ash, or AKC-approved Spinetoram/Emamectin benzoate.",
            ctrlNe: "नियमित अनुगमन गर्ने; नीमजन्य विषादी, गुभोमा खरानी/माटो हाल्ने वा कृषि ज्ञान केन्द्रको सल्लाहमा सुरक्षित विषादी छर्ने।"
          },
          {
            nameEn: "Turcicum Leaf Blight (पात डढुवा)", nameNe: "पात डढुवा रोग (Exserohilum turcicum)",
            partsEn: "Lower to upper leaves", partsNe: "तल्लोदेखि माथिल्लो पात",
            symEn: "Long cigar-shaped grayish-green to tan lesions on leaves.",
            symNe: "पातमा लाम्चा खैरो–खरानी रङका डढुवा दागहरू देखिने।",
            ctrlEn: "Plant resistant varieties (Manakamana-3, Deuti), rotate crops, and plow under crop residue.",
            ctrlNe: "अवरोधक जात (मनकामना–३, देउती) लगाउने, बालीचक्र अपनाउने र बाली अवशेष नष्ट गर्ने।"
          }
        ],
        yieldEn: "Estimated 3.0 – 5.0 t/ha (150 – 250 kg/ropani) for OPVs; higher for hybrids.",
        yieldNe: "अनुमानित ३.० – ५.० टन/हेक्टर (१५० – २५० के.जी./रोपनी) उन्नत जातमा।",
        storageEn: "Dry shelled grain below 12% moisture to prevent weevil and aflatoxin mold.",
        storageNe: "घुन र ढुसीबाट जोगाउन दानालाई १२% भन्दा कम चिस्यानमा सुकाएर भण्डारण गर्ने।",
        faqs: [
          { qEn: "When should Urea be top-dressed in maize?", qNe: "मकैमा युरिया टपड्रेस कहिले गर्ने?", aEn: "Split remaining Urea at knee-high stage (~30 days) and just before tasseling (~50 days), followed by earthing up.", aNe: "बाँकी युरिया घुँडासम्म आउँदा (करिब ३० दिन) र धानचमर निस्कनुअघि (करिब ५० दिन) दुई पटक गरी उकेरा लगाउने।" }
        ]
      }),

      makeCrop({
        id: "wheat", en: "Wheat", ne: "गहुँ", roman: "Gahun", sci: "Triticum aestivum L.", icon: "🌿",
        category: "Cereals", seasons: ["Winter"], zones: ["Terai", "Mid-Hills", "High Hills"],
        varieties: "Gautam, Vijay, Bhrikuti, Banganga (Terai); WK-1204, Dhaulagiri, Pasang Lhamu (Mid & High Hills)",
        descEn: "Nepal's third major cereal crop grown in winter after rice or maize harvest.",
        descNe: "धान वा मकै भित्र्याएपछि हिउँद याममा खेती गरिने नेपालको तेस्रो प्रमुख खाद्यान्न बाली।",
        waterEn: "Moderate (CRI stage 20–25 DAS is most critical)", waterNe: "मध्यम (छरेको २०–२५ दिनमा मुकुट जरा आउने बेला अति महत्वपूर्ण)",
        rootEn: "40–60 cm", rootNe: "४०–६० से.मी.",
        phEn: "6.0 – 7.5", tempEn: "10°C – 25°C", tempNe: "१०°–२५° से.",
        soilEn: "Well-drained loam to clay loam.", soilNe: "पानी नजम्ने दोमट वा चिम्टाइलो दोमट माटो।",
        plantEn: "Terai: Mangsir 1–15 | Mid-Hills: Kartik–Mangsir | High Hills: Ashoj–Kartik", plantNe: "तराई: मंसिर १–१५ | मध्यपहाड: कार्तिक–मंसिर | उच्च पहाड: असोज–कार्तिक",
        harvestEn: "Terai: Chaitra | Mid-Hills: Baisakh | High Hills: Jestha–Ashadh", harvestNe: "तराई: चैत | मध्यपहाड: बैशाख | उच्च पहाड: जेठ–असार",
        seedSpacingEn: "Seed rate: 120 kg/ha (6 kg/ropani). Row spacing: 20–22.5 cm.",
        seedSpacingNe: "बीउ दर: १२० के.जी./हेक्टर (६ के.जी./रोपनी)। लाइन दूरी: २०–२२.५ से.मी.।",
        fymHa: "6–10 t/ha", npkHa: "100-50-25 kg/ha (Irrigated)",
        ropaniDoseEn: "FYM 300–500 kg · Urea ~9 kg · DAP ~5.5 kg · MOP ~2 kg",
        ropaniDoseNe: "गोठे मल ३००–५०० के.जी. · युरिया ~९ के.जी. · डीएपी ~५.५ के.जी. · पोटास ~२ के.जी.",
        diseases: [
          {
            nameEn: "Yellow / Stripe Rust (पहेंलो सिन्दुरे रोग)", nameNe: "पहेंलो सिन्दुरे रोग (Puccinia striiformis)",
            partsEn: "Leaves & leaf sheaths", partsNe: "पात र पातको डाँठ",
            symEn: "Bright yellow-orange pustules arranged in narrow parallel stripes along leaf veins.",
            symNe: "पातको नसाको समानान्तर लामो धर्सामा चम्किलो पहेंलो–सुन्तला धुलोका फोका देखिने।",
            ctrlEn: "Grow rust-resistant varieties (WK-1204, Vijay, Gautam); consult AKC for Propiconazole if severe.",
            ctrlNe: "सिन्दुरे अवरोधक जात (WK-1204, विजय, गौतम) लगाउने; प्रकोप बढे कृषि ज्ञान केन्द्रको सल्लाहमा प्रोपिकोनाजोल छर्ने।"
          },
          {
            nameEn: "Loose Smut (कालो पोके रोग)", nameNe: "कालो पोके रोग (Ustilago tritici)",
            partsEn: "Wheat spikes / heads", partsNe: "गहुँको बाला",
            symEn: "Entire wheat head turns into a black powdery mass of fungal spores instead of grains.",
            symNe: "बालामा दाना लाग्नुको सट्टा पूरै बाला कालो धुलोको पोकोमा परिणत हुने।",
            ctrlEn: "Use certified treated seed; carefully bag and destroy black heads before wind spreads spores.",
            ctrlNe: "प्रमाणित उपचारित बीउ लगाउने; हावाले धुलो उडाउनुअघि कालो बाला प्लास्टिकले छोपेर उखेली नष्ट गर्ने।"
          }
        ],
        yieldEn: "Estimated 2.5 – 4.2 t/ha (125 – 210 kg/ropani).",
        yieldNe: "अनुमानित २.५ – ४.२ टन/हेक्टर (१२५ – २१० के.जी./रोपनी)।",
        storageEn: "Dry grain to <12% moisture and store in dry, rodent-proof containers.",
        storageNe: "दानालाई १२% भन्दा कम चिस्यानमा सुकाई मुसा नलाग्ने सुख्खा भाँडामा भण्डारण गर्ने।",
        faqs: [
          { qEn: "What is the single most important irrigation time for wheat?", qNe: "गहुँमा सिँचाइ गर्ने सबैभन्दा महत्वपूर्ण समय कुन हो?", aEn: "Crown Root Initiation (CRI) stage, 20–25 days after sowing, along with first Urea top-dressing.", aNe: "बीउ छरेको २०–२५ दिनमा मुकुट जरा (CRI) आउने बेला र युरियाको पहिलो टपड्रेससँगै सिँचाइ गर्नु अति जरूरी हुन्छ।" }
        ]
      }),

      makeCrop({
        id: "millet", en: "Finger Millet (Kodo)", ne: "कोदो", roman: "Kodo", sci: "Eleusine coracana", icon: "🌾",
        category: "Cereals", seasons: ["Monsoon", "Summer"], zones: ["Mid-Hills", "High Hills", "Terai"],
        varieties: "Okhle-1, Dalle-1, Kabre Kodo-1, Kabre Kodo-2, Sailung Kodo-1",
        descEn: "Climate-resilient, calcium- and iron-rich mountain cereal widely relayed with maize in Nepal's hills.",
        descNe: "नेपालको पहाडी क्षेत्रमा मकैभित्र घुसुवा बालीका रूपमा खेती गरिने पोषिलो र खडेरी सहन सक्ने अन्नबाली।",
        waterEn: "Low (Rainfed; avoid waterlogging)", waterNe: "कम (वर्षे आकाशे भर; पानी जम्न नदिनुहोस्)",
        rootEn: "25–40 cm", rootNe: "२५–४० से.मी.",
        phEn: "5.0 – 7.5", tempEn: "15°C – 30°C", tempNe: "१५°–३०° से.",
        soilEn: "Sandy loam to red lateritic hill soils with good drainage.", soilNe: "पानी नजम्ने बलौटे दोमट वा पहाडी रातो माटो।",
        plantEn: "High Hills: Jestha–Ashadh | Mid-Hills (Relay in Maize): Ashadh–Shrawan", plantNe: "उच्च पहाड: जेठ–असार | मध्यपहाड (मकैभित्र घुसुवा): असार–श्रावण",
        harvestEn: "Kartik–Mangsir", harvestNe: "कार्तिक–मंसिर",
        seedSpacingEn: "Seed rate: 8–10 kg/ha (400–500 g/ropani) for transplanting. Spacing: 15–20 × 10 cm.",
        seedSpacingNe: "बीउ दर: ८–१० के.जी./हेक्टर (४००–५०० ग्राम/रोपनी) बेर्ना सार्न। दूरी: १५–२० × १० से.मी.।",
        fymHa: "5–8 t/ha", npkHa: "50-30-20 kg/ha",
        ropaniDoseEn: "FYM 250–400 kg · Urea ~4.2 kg · DAP ~3.3 kg · MOP ~1.7 kg",
        ropaniDoseNe: "गोठे मल २५०–४०० के.जी. · युरिया ~४.२ के.जी. · डीएपी ~३.३ के.जी. · पोटास ~१.७ के.जी.",
        diseases: [
          {
            nameEn: "Finger / Neck Blast (कोदोको मरुवा रोग)", nameNe: "कोदोको मरुवा रोग (Pyricularia grisea)",
            partsEn: "Leaves, neck & grain fingers", partsNe: "पात, घाँटी र बालाका औंला",
            symEn: "Spindle leaf spots and browning/breakage at the neck of the finger panicle.",
            symNe: "पातमा लाम्चा थोप्ला र बालाको घाँटी खैरो भई भाँचिने तथा दाना नलाग्ने।",
            ctrlEn: "Use resistant varieties (Kabre Kodo-1, Sailung Kodo-1), avoid excess Nitrogen, and remove weeds.",
            ctrlNe: "अवरोधक जात (काभ्रे कोदो–१, शैलुङ कोदो–१) लगाउने, युरिया धेरै नहाल्ने र झारपात सफा राख्ने।"
          }
        ],
        yieldEn: "Estimated 1.5 – 2.5 t/ha (75 – 125 kg/ropani).",
        yieldNe: "अनुमानित १.५ – २.५ टन/हेक्टर (७५ – १२५ के.जी./रोपनी)।",
        storageEn: "Dry heads well, thresh, and store clean grain in dry airtight containers (stores for years without weevils).",
        storageNe: "बाला राम्ररी सुकाई चुटेर सफा दाना हावा नछिर्ने भाँडामा राख्ने (वर्षौंसम्म घुन लाग्दैन)।",
        faqs: [
          { qEn: "How old should finger millet seedlings be when transplanted into standing maize?", qNe: "मकैभित्र कोदो सार्दा बेर्ना कति दिनको हुनुपर्छ?", aEn: "25–30 days old seedlings establish best in Mid-Hills without overcrowding maize.", aNe: "मध्यपहाडमा २५–३० दिनको बेर्ना सार्दा छिटो जरा समात्छ।" }
        ]
      }),

      makeCrop({
        id: "potato", en: "Potato", ne: "आलु", roman: "Aalu", sci: "Solanum tuberosum L.", icon: "🥔",
        category: "Roots & Tubers", seasons: ["Autumn", "Winter", "Spring"], zones: ["Terai", "Mid-Hills", "High Hills"],
        varieties: "Kufri Jyoti, Janakdev, Khumal Seto-1, Khumal Rato-2, Cardinal, Desiree, Himalaya, Ason, Shivalik",
        descEn: "High-value cool-season tuber crop cultivated across Terai winter, Mid-Hills, and High-Hill summer.",
        descNe: "तराईको हिउँद, मध्यपहाड र उच्च पहाडमा खेती गरिने प्रमुख नगदे कन्दमूल बाली।",
        waterEn: "Every 4–5 days in warm/dry weather (70–80% FC sandy / 60–70% clay)", waterNe: "गर्मी/सुख्खामा ४–५ दिनमा (७०–८०% चिस्यान बलौटे / ६०–७०% चिम्टाइलो)",
        rootEn: "30–40 cm (Earthing up ridges essential)", rootNe: "३०–४० से.मी. (उकेरा लगाउन आवश्यक)",
        phEn: "5.2 – 6.5", tempEn: "15°C – 22°C for tuberization", tempNe: "दाना लाग्न १५°–२२° से. उत्तम",
        soilEn: "Loose, friable, well-drained sandy loam to loam soil.", soilNe: "खुकुलो, भुरभुरे र पानी नजम्ने बलौटे दोमट माटो।",
        plantEn: "Terai: Ashoj–Kartik | Mid-Hills: Bhadra–Ashoj (or Magh) | High Hills: Poush–Falgun", plantNe: "तराई: असोज–कार्तिक | मध्यपहाड: भदौ–असोज | उच्च पहाड: पुस–फागुन",
        harvestEn: "Terai & Mid-Hills: Poush–Falgun | High Hills: Jestha–Ashadh", harvestNe: "तराई र मध्यपहाड: पुस–फागुन | उच्च पहाड: जेठ–असार",
        seedSpacingEn: "Seed tuber: 1.5–2.0 t/ha (75–100 kg/ropani, 30–50 g sprouted tubers). Spacing: 60 × 25 cm.",
        seedSpacingNe: "बीउ आलु: १.५–२.० टन/हेक्टर (७५–१०० के.जी./रोपनी, ३०–५० ग्रामका टुसाएका दाना)। दूरी: ६० × २५ से.मी.।",
        fymHa: "20–30 t/ha", npkHa: "150–200 : 75–100 : 150–175 kg/ha",
        ropaniDoseEn: "FYM 1017–1526 kg · Urea 13–18 kg · DAP 8–11 kg · MOP 13–15 kg",
        ropaniDoseNe: "गोठे मल १०१७–१५२६ के.जी. · युरिया १३–१८ के.जी. · डीएपी ८–११ के.जी. · पोटास १३–१५ के.जी.",
        diseases: [
          {
            nameEn: "Late Blight (डढुवा रोग)", nameNe: "पछौटे डढुवा रोग (Phytophthora infestans)",
            partsEn: "Leaves, stems & tubers", partsNe: "पात, डाँठ र आलुका दाना",
            symEn: "Dark water-soaked patches on leaf margins with white cottony mold underneath in cool foggy weather.",
            symNe: "चिसो र हुस्सु लाग्दा पातको किनारामा कालो भिजेको दाग र पातमुनि सेतो भुवाजस्तो ढुसी देखिने।",
            ctrlEn: "Plant resistant varieties (Janakdev, Khumal Seto-1, Himalaya, Ason, Shivalik); Trichoderma drench; consult AKC for Krilaxyl Gold (2.5 g/L) or Dimethomorph (1.5–2.5 g/L) sprays.",
            ctrlNe: "अवरोधक जात (जनकदेव, खुमल सेतो–१) लगाउने; ट्राइकोडर्मा प्रयोग गर्ने; कृषि ज्ञान केन्द्रको सल्लाहमा विषादी छर्ने।"
          },
          {
            nameEn: "Bacterial Wilt / Brown Rot (खैरो पिप रोग)", nameNe: "खैरो पिप / ओइलाउने रोग (Ralstonia solanacearum)",
            partsEn: "Whole plant & vascular ring of tuber", partsNe: "पूरा बोट र आलुको भित्री घेरा",
            symEn: "Sudden green wilting without yellowing; cutting tuber shows brown ring oozing creamy bacterial ooze.",
            symNe: "पात नपहेंलिई बोट एक्कासि ओइलाउने; दाना काट्दा भित्र खैरो घेरा र सेतो लेदो निस्कने।",
            ctrlEn: "Use certified disease-free seed tubers, 3-year non-solanaceous crop rotation, raised beds, and village-level sanitation.",
            ctrlNe: "प्रमाणित निरोगी बीउ आलु प्रयोग गर्ने, ३ वर्षसम्म आलु/गोलभेडा/भन्टा नलगाउने र उठेको ड्याङ बनाउने।"
          }
        ],
        yieldEn: "Estimated 18 – 30 t/ha (900 – 1,500 kg/ropani).",
        yieldNe: "अनुमानित १८ – ३० टन/हेक्टर (९०० – १,५०० के.जी./रोपनी)।",
        storageEn: "Cure tubers in shade for 10–14 days, sort damaged ones, and store in cool, dark, ventilated rooms or cold store.",
        storageNe: "छायाँमा १०–१४ दिन सुकाई काटिएका दाना छान्ने र चिसो, अँध्यारो तथा हावा खेल्ने कोठा वा शीतभण्डारमा राख्ने।",
        faqs: [
          { qEn: "Why do exposed potato tubers turn green?", qNe: "माटोबाहिर निस्किएका आलु हरियो किन हुन्छन्?", aEn: "Sunlight triggers bitter, toxic solanine. Earth up soil ridges 15–20 cm high around stems 30–35 days after planting.", aNe: "घाम पर्दा आलुमा विषाक्त सोलानाइन बन्छ। रोपेको ३०–३५ दिनमा १५–२० से.मी. अग्लो उकेरा लगाउनुहोस्।" }
        ]
      }),

      makeCrop({
        id: "tomato", en: "Tomato", ne: "गोलभेंडा (टमाटर)", roman: "Golbheda", sci: "Solanum lycopersicum", icon: "🍅",
        category: "Vegetables", seasons: ["Spring", "Summer", "Monsoon", "Autumn", "Winter"], zones: ["Terai", "Mid-Hills", "High Hills"],
        varieties: "Srijana (F1), CLN 2026, Pusa Ruby, Monprecus, Roma; Grafting on KER-DC-117 rootstock",
        descEn: "Nepal's leading commercial fruit vegetable grown open-field and inside plastic tunnels across all zones.",
        descNe: "खुला खेत र प्लास्टिक टनेलमा नेपालभर व्यावसायिक खेती गरिने प्रमुख फल तरकारी।",
        waterEn: "Every 3–4 days in summer (70–80% FC; avoid wetting leaves)", waterNe: "गर्मीमा ३–४ दिनमा (७०–८०% चिस्यान; पात नभिजाउने)",
        rootEn: "60–150 cm (Staking & raised beds recommended)", rootNe: "६०–१५० से.मी. (थाँक्रा र उठेको ड्याङ उत्तम)",
        phEn: "6.0 – 6.8", tempEn: "18°C – 28°C", tempNe: "१८°–२८° से.",
        soilEn: "Well-drained, fertile sandy loam to loam rich in organic matter.", soilNe: "पानी नजम्ने, प्राङ्गारिक पदार्थयुक्त मलिलो दोमट माटो।",
        plantEn: "Terai: Ashadh–Ashoj, Poush–Magh | Mid-Hills: Chaitra–Baisakh, Shrawan–Bhadra | High Hills: Chaitra–Ashadh",
        plantNe: "तराई: असार–असोज, पुस–माघ | मध्यपहाड: चैत–बैशाख, साउन–भदौ | उच्च पहाड: चैत–असार",
        harvestEn: "Terai: Poush–Falgun, Ashadh–Shrawan, Ashoj–Kartik | Mid-Hills: Shrawan–Bhadra, Ashoj–Kartik | High Hills: Shrawan–Bhadra",
        harvestNe: "तराई: पुस–फागुन, असार–साउन, असोज–कात्तिक | मध्यपहाड: साउन–भदौ, असोज–कात्तिक | उच्च पहाड: साउन–भदौ",
        seedSpacingEn: "Seed rate: 300–400 g/ha (15–20 g/ropani). Spacing: 75 × 45–60 cm.",
        seedSpacingNe: "बीउ दर: ३००–४०० ग्राम/हेक्टर (१५–२० ग्राम/रोपनी)। दूरी: ७५ × ४५–६० से.मी.।",
        fymHa: "20 t/ha", npkHa: "120-80-60 kg/ha",
        ropaniDoseEn: "FYM 1017 kg · Urea 10 kg · DAP 9 kg · MOP 5 kg",
        ropaniDoseNe: "गोठे मल १०१७ के.जी. · युरिया १० के.जी. · डीएपी ९ के.जी. · पोटास ५ के.जी.",
        diseases: [
          {
            nameEn: "Bacterial Wilt (ओइलाउने रोग)", nameNe: "ब्याक्टेरियल ओइलाउने रोग (Ralstonia)",
            partsEn: "Whole plant & stem vascular tissue", partsNe: "पूरा बोट र डाँठको भित्री नसा",
            symEn: "Rapid wilting of green leaves during midday heat without yellowing; stem cut in clear water releases milky bacterial threads.",
            symNe: "दिउँसोको घाममा पात हरियै छँदा बोट ओइलाउने; डाँठ काटेर सफा पानीमा डुबाउँदा सेतो धागोजस्तो लेदो निस्कने।",
            ctrlEn: "Use grafted seedlings (KER-DC-117 rootstock) or resistant Srijana / CLN 2026, raised beds, 2–3 yr rotation, and agricultural lime.",
            ctrlNe: "कलमी बेर्ना (KER-DC-117) वा अवरोधक जात (सिर्जना, CLN 2026), उठेको ड्याङ, २–३ वर्षे बालीचक्र र कृषि चुन प्रयोग गर्ने।"
          },
          {
            nameEn: "Late Blight & Leaf Curl Virus (डढुवा र पात खुम्चिने भाइरस)", nameNe: "पछौटे डढुवा र पात खुम्चिने रोग (TLCV)",
            partsEn: "Leaves, stems & fruits", partsNe: "पात, डाँठ र फल",
            symEn: "Late blight causes dark brown-black lesions on leaves/fruits; TLCV causes upward leaf curling and stunting spread by whiteflies.",
            symNe: "डढुवामा पात र फलमा कालो–खैरो दाग लाग्छ; भाइरसमा सेतो झिँगाबाट पात माथितिर खुम्चिन्छ र बोट पुड्को हुन्छ।",
            ctrlEn: "Use yellow sticky traps, rogue infected virus plants early, stake/prune lower leaves, and confirm fungicide/whitefly sprays with AKC.",
            ctrlNe: "पहेंलो च्यापच्यापे पासो राख्ने, रोगी बोट उखेल्ने, थाँक्रा दिने र विषादी छर्नुअघि कृषि ज्ञान केन्द्रमा सल्लाह लिने।"
          }
        ],
        yieldEn: "Estimated 25 – 50 t/ha (1,250 – 2,500 kg/ropani) depending on open-field vs. tunnel.",
        yieldNe: "अनुमानित २५ – ५० टन/हेक्टर (१,२५० – २,५०० के.जी./रोपनी) खुला खेत वा टनेल अनुसार।",
        storageEn: "Pick at breaker/pink stage for distant markets; pack in ventilated plastic crates.",
        storageNe: "टाढाको बजारका लागि हल्का रातो पस्न थालेपछि टिपी हावा खेल्ने प्लास्टिक क्रेटमा प्याक गर्ने।",
        faqs: [
          { qEn: "Why do tomato flowers drop without setting fruit?", qNe: "गोलभेंडाको फूल फल नलागी किन झर्छ?", aEn: "Extreme heat (>32°C), cold nights (<10°C), uneven watering, or excess Nitrogen. Water consistently and mulch.", aNe: "अत्यधिक गर्मी (>३२° से.), धेरै चिसो (<१०° से.), अनियमित सिँचाइ वा युरिया बढी हुँदा फूल झर्छ। नियमित सिँचाइ र छापो दिनुहोस्।" }
        ]
      }),

      makeCrop({
        id: "lentil", en: "Lentil (Masuro)", ne: "मसुरो", roman: "Masuro", sci: "Lens culinaris", icon: "🫘",
        category: "Pulses", seasons: ["Winter", "Autumn"], zones: ["Terai", "Mid-Hills"],
        varieties: "Shital, Simrik, Shikhar, Khajura Masuro-1, Khajura Masuro-2, Sagun, Shraddha",
        descEn: "Nepal's most important winter pulse crop that enriches soil nitrogen after paddy harvest.",
        descNe: "धान काटेपछि हिउँदमा खेती गरिने र माटोमा नाइट्रोजन स्थिरीकरण गर्ने नेपालको प्रमुख दलहन बाली।",
        waterEn: "Low (Mostly residual moisture; 1 light irrigation at pod filling if dry)", waterNe: "कम (खेतको चिस्यानमै हुने; सुख्खा भए कोसा लाग्ने बेला १ हल्का सिँचाइ)",
        rootEn: "25–40 cm", rootNe: "२५–४० से.मी.",
        phEn: "6.0 – 7.5", tempEn: "15°C – 25°C", tempNe: "१५°–२५° से.",
        soilEn: "Well-drained loam to clay loam; sensitive to waterlogging.", soilNe: "पानी नजम्ने दोमट वा चिम्टाइलो दोमट माटो।",
        plantEn: "Kartik–Mangsir (Relay or post-rice)", plantNe: "कार्तिक–मंसिर (धानभित्र घुसुवा वा धान काटेपछि)",
        harvestEn: "Falgun–Chaitra", harvestNe: "फागुन–चैत",
        seedSpacingEn: "Seed rate: 30–40 kg/ha (1.5–2 kg/ropani). Row spacing: 25–30 cm.",
        seedSpacingNe: "बीउ दर: ३०–४० के.जी./हेक्टर (१.५–२ के.जी./रोपनी)। लाइन दूरी: २५–३० से.मी.।",
        fymHa: "4–6 t/ha", npkHa: "20-40-20 kg/ha (Starter N only)",
        ropaniDoseEn: "FYM 200–300 kg · Urea ~0.5 kg · DAP ~4.3 kg · MOP ~1.7 kg (Treat seed with Rhizobium)",
        ropaniDoseNe: "गोठे मल २००–३०० के.जी. · युरिया ~०.५ के.जी. · डीएपी ~४.३ के.जी. · पोटास ~१.७ के.जी. (राइजोबियम उपचार)",
        diseases: [
          {
            nameEn: "Stemphylium Blight & Wilt (डढुवा र ओइलाउने रोग)", nameNe: "स्टेम्फाइलियम डढुवा र ओइलाउने रोग",
            partsEn: "Leaves, twigs & roots", partsNe: "पात, मुना र जरा",
            symEn: "Small light-brown leaf spots merging to cause premature leaf drop and dry twisted tips; Fusarium wilt yellows/dries whole plants.",
            symNe: "पातमा साना खैरा थोप्ला फैलिएर पात झर्ने र मुना सुक्ने; ओइलाउने रोगमा पूरा बोट पहेंलिएर सुक्ने।",
            ctrlEn: "Plant resistant varieties (Khajura Masuro-2, Sagun, Shraddha), avoid dense sowing/waterlogging, and rotate crops.",
            ctrlNe: "अवरोधक जात (खजुरा मसुरो–२, सगुन, श्रद्धा) लगाउने, बाक्लो नछर्ने, पानी जम्न नदिने र बालीचक्र अपनाउने।"
          }
        ],
        yieldEn: "Estimated 1.0 – 1.8 t/ha (50 – 90 kg/ropani).",
        yieldNe: "अनुमानित १.० – १.८ टन/हेक्टर (५० – ९० के.जी./रोपनी)।",
        storageEn: "Dry seeds below 10% moisture; mix dry neem leaves or store airtight against bruchid beetles.",
        storageNe: "घुन (ब्रुकिड) बाट जोगाउन दाना १०% भन्दा कम चिस्यानमा सुकाई सुकेको नीमको पात मिसाएर हावा नछिर्ने भाँडामा राख्ने।",
        faqs: [
          { qEn: "Does lentil need heavy Urea fertilizer?", qNe: "मसुरोमा धेरै युरिया मल हाल्नुपर्छ?", aEn: "No. Lentil fixes its own nitrogen via root nodules; only a small starter dose (20 kg N/ha) is needed.", aNe: "पर्दैन। मसुरोको जराका गिर्खाले आफै नाइट्रोजन बनाउँछ; सुरुमा थोरै आधार मल मात्र पर्याप्त हुन्छ।" }
        ]
      }),

      makeCrop({
        id: "mustard", en: "Mustard / Rapeseed (Tori)", ne: "तोरी", roman: "Tori", sci: "Brassica campestris var. toria", icon: "🌼",
        category: "Oilseeds", seasons: ["Autumn", "Winter"], zones: ["Terai", "Mid-Hills"],
        varieties: "Unnati, Preeti, Pragati, Bikash, Lumle Tori-1, Morang Tori-2",
        descEn: "Nepal's primary winter oilseed crop grown for cooking oil and nutritious oilcake (पिना) fertilizer.",
        descNe: "खाना पकाउने तेल र मलिलो तोरीको पिनाका लागि हिउँदमा खेती गरिने नेपालको मुख्य तेलहन बाली।",
        waterEn: "Low–Moderate (1–2 irrigations at pre-flowering & pod filling)", waterNe: "कम–मध्यम (फूल फुल्नुअघि र कोसा लाग्ने बेला १–२ सिँचाइ)",
        rootEn: "30–45 cm", rootNe: "३०–४५ से.मी.",
        phEn: "6.0 – 7.5", tempEn: "12°C – 25°C", tempNe: "१२°–२५° से.",
        soilEn: "Well-drained sandy loam to loam soil.", soilNe: "पानी नजम्ने बलौटे दोमट वा दोमट माटो।",
        plantEn: "Ashoj–Kartik", plantNe: "असोज–कार्तिक",
        harvestEn: "Magh–Falgun", harvestNe: "माघ–फागुन",
        seedSpacingEn: "Seed rate: 6–8 kg/ha (300–400 g/ropani). Spacing: 30 × 10 cm.",
        seedSpacingNe: "बीउ दर: ६–८ के.जी./हेक्टर (३००–४०० ग्राम/रोपनी)। दूरी: ३० × १० से.मी.।",
        fymHa: "6–8 t/ha", npkHa: "60-40-20 kg/ha (+20 kg Sulphur/ha)",
        ropaniDoseEn: "FYM 300–400 kg · Urea ~5 kg · DAP ~4.3 kg · MOP ~1.7 kg",
        ropaniDoseNe: "गोठे मल ३००–४०० के.जी. · युरिया ~५ के.जी. · डीएपी ~४.३ के.जी. · पोटास ~१.७ के.जी.",
        diseases: [
          {
            nameEn: "Mustard Aphid (लाही कीरा)", nameNe: "तोरीको लाही कीरा (Lipaphis erysimi)",
            partsEn: "Tender shoots, flower buds & pods", partsNe: "कलिलो मुना, कोपिला र कोसा",
            symEn: "Dense colonies of small green-gray aphids sucking sap, causing sticky honeydew and empty pods.",
            symNe: "मुना र कोसामा हरियो–खरानी रङका लाहीको झुण्डले रस चुसी बोट लिसिलो हुने र कोसा नलाग्ने।",
            ctrlEn: "Sow timely in Ashoj–Kartik (late sowing suffers heavy aphid attack), conserve ladybird beetles, spray neem oil or soap-water early.",
            ctrlNe: "असोज–कार्तिकमै समयमा छर्ने (ढिलो छर्दा लाही बढी लाग्छ), खपटे कीरा जोगाउने र सुरुमै नीम तेल छर्ने।"
          },
          {
            nameEn: "Alternaria Blight (डढुवा रोग)", nameNe: "अल्टरनेरिया डढुवा रोग",
            partsEn: "Leaves, stems & siliquae (pods)", partsNe: "पात, डाँठ र कोसा",
            symEn: "Dark brown target-board concentric spots on leaves and pods.",
            symNe: "पात र कोसामा गोलो चक्रजस्तो गाढा खैरो थोप्ला देखिने।",
            ctrlEn: "Use clean seed, practice 2–3 yr crop rotation, and consult AKC for Mancozeb spray if needed.",
            ctrlNe: "स्वस्थ बीउ लगाउने, २–३ वर्षे बालीचक्र अपनाउने र आवश्यकता अनुसार कृषि ज्ञान केन्द्रको सल्लाहमा म्यानकोजेब छर्ने।"
          }
        ],
        yieldEn: "Estimated 0.9 – 1.5 t/ha (45 – 75 kg/ropani).",
        yieldNe: "अनुमानित ०.९ – १.५ टन/हेक्टर (४५ – ७५ के.जी./रोपनी)।",
        storageEn: "Harvest when 75% pods turn yellow to prevent shattering; dry seeds to <8% moisture before storage.",
        storageNe: "दाना झर्नबाट जोगाउन ७५% कोसा पहेंलो भएपछि काट्ने र ८% भन्दा कम चिस्यानमा सुकाएर राख्ने।",
        faqs: [
          { qEn: "How can farmers reduce aphid damage without heavy pesticides?", qNe: "धेरै विषादी नछरी तोरीमा लाही कसरी कम गर्ने?", aEn: "Plant early (Ashoj–early Kartik) so pods mature before peak winter aphid buildup.", aNe: "असोजदेखि कार्तिक पहिलो हप्ताभित्रै तोरी छर्नाले लाहीको प्रकोप बढ्नुअघि नै कोसा छिप्पिन्छ।" }
        ]
      }),

      makeCrop({
        id: "eggplant", en: "Eggplant (Brinjal)", ne: "भन्टा", roman: "Bhanta", sci: "Solanum melongena", icon: "🍆",
        category: "Vegetables", seasons: ["Spring", "Summer", "Monsoon", "Autumn", "Winter"], zones: ["Terai", "Mid-Hills", "High Hills"],
        varieties: "Nurki, Pusa Purple Long, Sarlahi Green, Arka Keshav; Grafting on KER-DC-117 / RS-101 rootstock",
        descEn: "Warm-season fruit vegetable grown year-round in Terai and spring–autumn in Mid & High Hills.",
        descNe: "तराईमा वर्षभरि र मध्य तथा उच्च पहाडमा वसन्तदेखि शरदसम्म खेती गरिने प्रमुख तरकारी।",
        waterEn: "Every 4–5 days in summer (70–80% FC)", waterNe: "गर्मीमा ४–५ दिनमा (७०–८०% चिस्यान)",
        rootEn: "45–60 cm", rootNe: "४५–६० से.मी.",
        tempEn: "20°C – 32°C", tempNe: "२०°–३२° से.",
        soilEn: "Deep, fertile, well-drained loam to clay loam.", soilNe: "गहिरो, मलिलो र पानी नजम्ने दोमट माटो।",
        plantEn: "Terai: Jestha–Ashadh, Ashoj–Kartik | Mid-Hills: Chaitra–Jestha, Shrawan–Bhadra | High Hills: Chaitra–Ashadh",
        plantNe: "तराई: जेठ–असार, असोज–कात्तिक | मध्यपहाड: चैत–जेठ, साउन–भदौ | उच्च पहाड: चैत–असार",
        harvestEn: "Terai: Falgun–Chaitra, Ashadh–Shrawan | Mid-Hills: Shrawan–Bhadra, Ashoj–Poush | High Hills: Shrawan–Bhadra",
        harvestNe: "तराई: फागुन–चैत, असार–साउन | मध्यपहाड: साउन–भदौ, असोज–पुस | उच्च पहाड: साउन–भदौ",
        seedSpacingEn: "Seed rate: 300–400 g/ha (15–20 g/ropani). Spacing: 75 × 60 cm.",
        seedSpacingNe: "बीउ दर: ३००–४०० ग्राम/हेक्टर (१५–२० ग्राम/रोपनी)। दूरी: ७५ × ६० से.मी.।",
        fymHa: "20 t/ha", npkHa: "120-80-60 kg/ha",
        ropaniDoseEn: "FYM 1017 kg · Urea 10 kg · DAP 9 kg · MOP 5 kg",
        ropaniDoseNe: "गोठे मल १०१७ के.जी. · युरिया १० के.जी. · डीएपी ९ के.जी. · पोटास ५ के.जी.",
        diseases: [
          {
            nameEn: "Bacterial Wilt & Fusarium Wilt (ओइलाउने रोग)", nameNe: "ओइलाउने रोग (Ralstonia / Fusarium)",
            partsEn: "Whole plant & roots", partsNe: "पूरा बोट र जरा",
            symEn: "Sudden wilting and death of plants during fruiting.",
            symNe: "फल लाग्ने बेला बोट एक्कासि ओइलाएर मर्ने।",
            ctrlEn: "Use resistant varieties (RS-101), grafting on KER-DC-117, crop rotation, and raised beds.",
            ctrlNe: "अवरोधक जात (RS-101), KER-DC-117 मा कलमी बेर्ना, बालीचक्र र उठेको ड्याङ अपनाउने।"
          },
          {
            nameEn: "Shoot & Fruit Borer / Root-Knot Nematode", nameNe: "गबारो कीरा र जराको गाँठे जुका",
            partsEn: "Tender shoots, fruits & roots", partsNe: "कलिलो मुना, फल र जरा",
            symEn: "Drooping shoots, bore holes in fruits; root galls causing stunted yellowing.",
            symNe: "मुना ओइलाउने, फलमा प्वाल पर्ने; जरामा गाँठा परी बोट पुड्को हुने।",
            ctrlEn: "Clip and destroy bored shoots/fruits, use pheromone traps, apply Trichoderma / Paecilomyces lilacinus and crop rotation.",
            ctrlNe: "कीरा लागेको मुना/फल टिपेर नष्ट गर्ने, फेरोमोन पासो, ट्राइकोडर्मा र बालीचक्र अपनाउने।"
          }
        ],
        yieldEn: "Estimated 25 – 40 t/ha (1,250 – 2,000 kg/ropani).",
        yieldNe: "अनुमानित २५ – ४० टन/हेक्टर (१,२५० – २,००० के.जी./रोपनी)।",
        storageEn: "Harvest glossy tender fruits with calyx; store in cool shade (10–12°C) and market promptly.",
        storageNe: "फल चम्किलो र कलिलो छँदै भेट्नोसहित टिपी चिसो छायाँमा राखी छिटो बजार पठाउने।",
        faqs: [
          { qEn: "How do I prevent brinjal plants from wilting suddenly in summer?", qNe: "गर्मीमा भन्टाको बोट एक्कासि ओइलाउनबाट कसरी जोगाउने?", aEn: "Plant grafted seedlings on KER-DC-117 rootstock, plant on raised beds, and avoid planting after tomato/potato.", aNe: "KER-DC-117 रुटस्टकमा कलमी बेर्ना लगाउनुहोस्, उठेको ड्याङ बनाउनुहोस् र आलु/गोलभेंडापछि नरोप्नुहोस्।" }
        ]
      }),

      makeCrop({
        id: "chili", en: "Chili / Capsicum", ne: "खुर्सानी / भेडे खुर्सानी", roman: "Khursani / Bhede Khursani", sci: "Capsicum annuum", icon: "🌶️",
        category: "Vegetables", seasons: ["Spring", "Summer", "Monsoon", "Autumn", "Winter"], zones: ["Terai", "Mid-Hills"],
        varieties: "Jwala, Akabare (Dalle), NS-1701 (Hot Chili); California Wonder, Yolo Wonder (Capsicum)",
        descEn: "Essential spice and fresh vegetable crop grown across Terai and Mid-Hills.",
        descNe: "तराई र मध्यपहाडमा मसला तथा ताजा तरकारीका रूपमा खेती गरिने प्रमुख नगदे बाली।",
        waterEn: "Every 4–5 days in summer (70–80% FC; sensitive to waterlogging)", waterNe: "गर्मीमा ४–५ दिनमा (७०–८०% चिस्यान; पानी जमे कुहिने)",
        rootEn: "45–60 cm", rootNe: "४५–६० से.मी.",
        tempEn: "18°C – 30°C", tempNe: "१८°–३०° से.",
        soilEn: "Well-drained, friable loam soil rich in organic matter.", soilNe: "पानी नजम्ने, प्राङ्गारिक पदार्थयुक्त खुकुलो दोमट माटो।",
        plantEn: "Terai: Falgun–Chaitra, Shrawan–Ashoj | Mid-Hills: Chaitra–Baisakh, Shrawan–Bhadra",
        plantNe: "तराई: फागुन–चैत, साउन–असोज | मध्यपहाड: चैत–बैशाख, साउन–भदौ",
        harvestEn: "Terai: Jestha–Ashadh, Ashoj–Poush | Mid-Hills: Shrawan–Bhadra, Ashoj–Falgun",
        harvestNe: "तराई: जेठ–असार, असोज–पुस | मध्यपहाड: साउन–भदौ, असोज–फागुन",
        seedSpacingEn: "Seed rate: 400–500 g/ha (20–25 g/ropani). Spacing: 60 × 45 cm.",
        seedSpacingNe: "बीउ दर: ४००–५०० ग्राम/हेक्टर (२०–२५ ग्राम/रोपनी)। दूरी: ६० × ४५ से.मी.।",
        fymHa: "20 t/ha", npkHa: "100–120 : 60–80 : 40–60 kg/ha",
        ropaniDoseEn: "FYM 1017 kg · Urea 8–10 kg · DAP 7–9 kg · MOP 3–5 kg",
        ropaniDoseNe: "गोठे मल १०१७ के.जी. · युरिया ८–१० के.जी. · डीएपी ७–९ के.जी. · पोटास ३–५ के.जी.",
        diseases: [
          {
            nameEn: "Bacterial Leaf Spot & Wilt (पातको थोप्ला र ओइलाउने रोग)", nameNe: "पातको थोप्ला र ओइलाउने रोग",
            partsEn: "Leaves, fruits & whole plant", partsNe: "पात, फल र पूरा बोट",
            symEn: "Water-soaked dark spots on leaves turning brown and dropping; sudden wilting in wet soils.",
            symNe: "पातमा पानी भिजेका खैरा थोप्ला परी पात झर्ने; चिसो माटोमा बोट एक्कासि ओइलाउने।",
            ctrlEn: "Use certified seed, raised beds, crop rotation; consult AKC for Copper oxychloride (3 g/L) spray.",
            ctrlNe: "प्रमाणित बीउ, उठेको ड्याङ र बालीचक्र अपनाउने; कृषि ज्ञान केन्द्रको सल्लाहमा कपर अक्सिक्लोराइड (३ ग्राम/लि.) छर्ने।"
          },
          {
            nameEn: "Leaf Curl / Mosaic Virus (पात खुम्चिने भाइरस)", nameNe: "पात खुम्चिने / मोज्याक भाइरस",
            partsEn: "Young leaves & growing tips", partsNe: "कलिलो पात र मुना",
            symEn: "Upward/downward curling, puckering, yellowing, and severe stunting spread by thrips, mites, and whiteflies.",
            symNe: "पात खुम्चिने, पहेँलिने र बोट पुड्को हुने (थ्रिप्स, सुलसुले र सेतो झिँगाबाट सर्ने)।",
            ctrlEn: "Use insect-proof nursery net, yellow/blue sticky traps, rogue infected plants early, and apply neem oil.",
            ctrlNe: "नर्सरीमा जाली लगाउने, पहेंलो/नीलो च्यापच्यापे पासो राख्ने, रोगी बोट उखेल्ने र नीम तेल प्रयोग गर्ने।"
          }
        ],
        yieldEn: "Estimated 12 – 20 t/ha (600 – 1,000 kg/ropani) green chili.",
        yieldNe: "अनुमानित १२ – २० टन/हेक्टर (६०० – १,००० के.जी./रोपनी) हरियो खुर्सानी।",
        storageEn: "Harvest green or fully red; dry red chilies thoroughly in sun for long storage.",
        storageNe: "हरियो वा रातो भएपछि टिप्ने; सुकाउने खुर्सानी घाममा राम्ररी सुकाएर ओभानो ठाउँमा राख्ने।",
        faqs: [
          { qEn: "Why do chili leaves curl upward like a boat?", qNe: "खुर्सानीको पात डुङ्गाजस्तो माथितिर किन खुम्चिन्छ?", aEn: "Usually thrips or viral infection transmitted by whiteflies/thrips. Use sticky traps, neem sprays, and remove virus-affected plants.", aNe: "थ्रिप्स कीरा वा सेतो झिँगाबाट सर्ने भाइरसले गर्दा हुन्छ। च्यापच्यापे पासो, नीम तेल प्रयोग गर्नुहोस् र रोगी बोट उखेल्नुहोस्।" }
        ]
      }),

      makeCrop({
        id: "cucumber", en: "Cucumber", ne: "काँक्रो", roman: "Kankro", sci: "Cucumis sativus", icon: "🥒",
        category: "Vegetables", seasons: ["Spring", "Summer", "Monsoon", "Autumn"], zones: ["Terai", "Mid-Hills", "High Hills"],
        varieties: "Bhaktapur Local, Kusle, Malini (F1), Ninja-179 (F1)",
        descEn: "Fast-growing warm-season cucurbit prized for fresh salad and local markets across Nepal.",
        descNe: "ताजा सलाद र तरकारीका लागि नेपालभर लोकप्रिय छिटो फल्ने लहरे बाली।",
        waterEn: "Every 3–4 days in summer (70–80% FC; furrow/drip preferred)", waterNe: "गर्मीमा ३–४ दिनमा (७०–८०% चिस्यान; कुलेसो/थोपा सिँचाइ उत्तम)",
        rootEn: "45–60 cm", rootNe: "४५–६० से.मी.",
        tempEn: "20°C – 32°C", tempNe: "२०°–३२° से.",
        soilEn: "Well-drained sandy loam to loam rich in organic matter.", soilNe: "पानी नजम्ने, प्राङ्गारिक पदार्थयुक्त बलौटे दोमट माटो।",
        plantEn: "Terai: Poush–Magh, Shrawan–Ashoj | Mid-Hills: Magh–Chaitra, Shrawan–Bhadra | High Hills: Chaitra–Ashadh",
        plantNe: "तराई: पुस–माघ, साउन–असोज | मध्यपहाड: माघ–चैत, साउन–भदौ | उच्च पहाड: चैत–असार",
        harvestEn: "Terai: Falgun–Chaitra, Ashoj–Magh | Mid-Hills: Chaitra–Shrawan, Bhadra–Ashoj | High Hills: Shrawan–Bhadra",
        harvestNe: "तराई: फागुन–चैत, असोज–माघ | मध्यपहाड: चैत–साउन, भदौ–असोज | उच्च पहाड: साउन–भदौ",
        seedSpacingEn: "Seed rate: 1.5–2.0 kg/ha (75–100 g/ropani). Spacing: 150 × 60 cm (or 60 × 60 cm raised beds).",
        seedSpacingNe: "बीउ दर: १.५–२.० के.जी./हेक्टर (७५–१०० ग्राम/रोपनी)। दूरी: १५० × ६० से.मी. (वा ६० × ६० से.मी. ड्याङ)।",
        fymHa: "15–20 t/ha", npkHa: "80–100 : 40–60 : 40 kg/ha",
        ropaniDoseEn: "FYM 763–1017 kg · Urea 7–8 kg · DAP 4–7 kg · MOP 3 kg",
        ropaniDoseNe: "गोठे मल ७६३–१०१७ के.जी. · युरिया ७–८ के.जी. · डीएपी ४–७ के.जी. · पोटास ३ के.जी.",
        diseases: [
          {
            nameEn: "Downy Mildew (पाते ढुसी / डाउनी मिल्ड्यू)", nameNe: "डाउनी मिल्ड्यू रोग (Hyaloperonospora)",
            partsEn: "Leaves (upper & lower surfaces)", partsNe: "पातको माथिल्लो र तल्लो सतह",
            symEn: "Angular yellow spots bounded by leaf veins with purplish-gray mold underneath in humid weather.",
            symNe: "पातको नसाबीच चारकुने पहेंलो थोप्ला र पातमुनि बैजनी–खरानी ढुसी देखिने।",
            ctrlEn: "Use raised beds, proper spacing (60×60 cm), drip/furrow irrigation; confirm Metalaxyl + mancozeb (2.5 g/L) or Copper oxychloride (3 g/L) with AKC.",
            ctrlNe: "उठेको ड्याङ, उचित दूरी र कुलेसो सिँचाइ गर्ने; कृषि ज्ञान केन्द्रको सल्लाहमा मेटालाक्सिल + म्यानकोजेब (२.५ ग्राम/लि.) छर्ने।"
          },
          {
            nameEn: "Powdery Mildew & CMV (खरानी रोग र मोज्याक भाइरस)", nameNe: "खरानी रोग र काँक्रोको मोज्याक भाइरस (CMV)",
            partsEn: "Leaves, stems & fruits", partsNe: "पात, लहरा र फल",
            symEn: "White talcum-like powder on leaves; CMV causes yellow-green mottling and deformed fruits spread by aphids.",
            symNe: "पातमा सेतो खरानी छरेजस्तो धुलो देखिने; भाइरसमा लाहीबाट पात छिर्बिरे भई फल बाङ्गिने।",
            ctrlEn: "For powdery mildew: neem oil 5%, milk spray (1:9), or Sulfur 80% WP (2 g/L). For CMV: control aphids, use reflective mulch, and rogue sick vines.",
            ctrlNe: "खरानी रोगमा नीम तेल ५%, दूध पानी (१:९) वा सल्फर २ ग्राम/लि.; भाइरसमा लाही नियन्त्रण र रोगी बोट उखेल्ने।"
          }
        ],
        yieldEn: "Estimated 15 – 30 t/ha (750 – 1,500 kg/ropani).",
        yieldNe: "अनुमानित १५ – ३० टन/हेक्टर (७५० – १,५०० के.जी./रोपनी)।",
        storageEn: "Harvest every 2–3 days while tender; store in cool shade (10–13°C) away from ethylene-producing fruits.",
        storageNe: "कलिलो छँदै हरेक २–३ दिनमा टिप्ने र चिसो छायाँ (१०–१३° से.) मा राख्ने।",
        faqs: [
          { qEn: "Why do young cucumbers turn bitter or crooked?", qNe: "काँक्रो किन तीतो वा बाङ्गो हुन्छ?", aEn: "Irregular watering, heat stress, or poor pollination. Keep soil moisture steady at 70–80% FC.", aNe: "अनियमित सिँचाइ, अत्यधिक गर्मी वा परागसेचनको कमीले हुन्छ। माटोमा नियमित चिस्यान राख्नुहोस्।" }
        ]
      }),

      makeCrop({
        id: "okra", en: "Okra (Lady's Finger)", ne: "भिण्डी (रामतोरियाँ)", roman: "Bhindi / Ramtoriya", sci: "Abelmoschus esculentus", icon: "🌿",
        category: "Vegetables", seasons: ["Spring", "Summer", "Monsoon", "Autumn", "Winter"], zones: ["Terai", "Mid-Hills", "High Hills"],
        varieties: "Arka Anamika, Parbhani Kranti, Pusa Sawani",
        descEn: "Heat-loving pod vegetable yielding continuously when harvested every 2–3 days.",
        descNe: "गर्मी मन पराउने कोसे तरकारी जसलाई हरेक २–३ दिनमा टिप्दा लामो समयसम्म फल दिइरहन्छ।",
        waterEn: "Every 4–5 days in summer (70–80% FC)", waterNe: "गर्मीमा ४–५ दिनमा (७०–८०% चिस्यान)",
        rootEn: "45–60 cm", rootNe: "४५–६० से.मी.",
        tempEn: "22°C – 35°C", tempNe: "२२°–३५° से.",
        soilEn: "Well-drained sandy loam to clay loam.", soilNe: "पानी नजम्ने बलौटे दोमट वा दोमट माटो।",
        plantEn: "All zones: Falgun–Chaitra, Ashadh–Shrawan", plantNe: "सबै क्षेत्रमा: फागुन–चैत, असार–साउन",
        harvestEn: "All zones: Poush–Falgun, Jestha–Ashadh, Ashoj–Kartik", harvestNe: "सबै क्षेत्रमा: पुस–फागुन, जेठ–असार, असोज–कात्तिक",
        seedSpacingEn: "Seed rate: 10–12 kg/ha (500–600 g/ropani). Spacing: 45–60 × 30 cm.",
        seedSpacingNe: "बीउ दर: १०–१२ के.जी./हेक्टर (५००–६०० ग्राम/रोपनी)। दूरी: ४५–६० × ३० से.मी.।",
        fymHa: "11.8 t/ha", npkHa: "118-79-39 kg/ha",
        ropaniDoseEn: "FYM 600 kg · Urea 10 kg · DAP 9 kg · MOP 3 kg",
        ropaniDoseNe: "गोठे मल ६०० के.जी. · युरिया १० के.जी. · डीएपी ९ के.जी. · पोटास ३ के.जी.",
        diseases: [
          {
            nameEn: "Yellow Vein Mosaic Virus (पहेंलो नसा भाइरस)", nameNe: "पहेंलो नसा मोज्याक भाइरस (YVMV)",
            partsEn: "Leaves & pods", partsNe: "पात र कोसा",
            symEn: "Leaf veins turn bright yellow forming a network; pods turn pale yellow and tough, spread by whiteflies.",
            symNe: "पातका नसाहरू चम्किलो पहेंलो भई जालोजस्तो देखिने र कोसा पहेंलो/कठोर हुने (सेतो झिँगाबाट सर्ने)।",
            ctrlEn: "Plant resistant varieties (Arka Anamika, Parbhani Kranti), rogue infected plants early, and use yellow sticky traps.",
            ctrlNe: "अवरोधक जात (अर्का अनामिका, परभनी क्रान्ति) लगाउने, रोगी बोट उखेल्ने र पहेंलो च्यापच्यापे पासो राख्ने।"
          },
          {
            nameEn: "Fusarium Wilt & Root-Knot Nematode", nameNe: "फ्युजारियम ओइलाउने रोग र जराको गाँठे जुका",
            partsEn: "Roots & vascular stem", partsNe: "जरा र डाँठ",
            symEn: "Yellowing and wilting of lower leaves; root galls stunting plant growth.",
            symNe: "तल्लो पात पहेंलिएर बोट ओइलाउने; जरामा गाँठा परी बोट नबढ्ने।",
            ctrlEn: "Avoid waterlogging, apply Trichoderma, intercrop/rotate with marigold, and follow 3-year crop rotation.",
            ctrlNe: "पानी जम्न नदिने, ट्राइकोडर्मा प्रयोग गर्ने, सयपत्री फूल/बालीचक्र (३ वर्ष) अपनाउने।"
          }
        ],
        yieldEn: "Estimated 10 – 16 t/ha (500 – 800 kg/ropani).",
        yieldNe: "अनुमानित १० – १६ टन/हेक्टर (५०० – ८०० के.जी./रोपनी)।",
        storageEn: "Harvest pods when 7–10 cm long and snap easily; handle gently to avoid bruising.",
        storageNe: "७–१० से.मी. लामो कलिलो कोसा भाँचिने अवस्थाको छँदै टिप्ने।",
        faqs: [
          { qEn: "How often should okra pods be harvested?", qNe: "भिण्डी कति–कति दिनमा टिप्नुपर्छ?", aEn: "Every 2–3 days. Leaving mature woody pods on the plant stops new flowering.", aNe: "हरेक २–३ दिनमा टिप्नुहोस्। बोटमा छिप्पिएको कोसा छोड्दा नयाँ फूल र कोसा लाग्न रोकिन्छ।" }
        ]
      }),

      makeCrop({
        id: "green-beans", en: "Green Beans (French / Pole Bean)", ne: "सिमी", roman: "Simi", sci: "Phaseolus vulgaris", icon: "🫛",
        category: "Vegetables", seasons: ["Spring", "Summer", "Monsoon", "Autumn"], zones: ["Terai", "Mid-Hills", "High Hills"],
        varieties: "Four Season (Chaumase), Trishuli Ghiu Simi, Contender, Kentucky Wonder",
        descEn: "Popular nitrogen-fixing pod vegetable grown in bush and pole (staking) forms across Nepal.",
        descNe: "नेपालभर झ्याङ्गे र थाँक्रे जातमा खेती गरिने लोकप्रिय कोसे तरकारी।",
        waterEn: "Every 4–5 days in summer (70–80% FC)", waterNe: "गर्मीमा ४–५ दिनमा (७०–८०% चिस्यान)",
        rootEn: "45–60 cm", rootNe: "४५–६० से.मी.",
        tempEn: "16°C – 28°C", tempNe: "१६°–२८° से.",
        soilEn: "Well-drained loam soil; sensitive to waterlogging and acidity.", soilNe: "पानी नजम्ने दोमट माटो।",
        plantEn: "Terai: Falgun–Chaitra | Mid-Hills: Chaitra–Baisakh, Shrawan–Bhadra | High Hills: Chaitra–Ashadh",
        plantNe: "तराई: फागुन–चैत | मध्यपहाड: चैत–बैशाख, साउन–भदौ | उच्च पहाड: चैत–असार",
        harvestEn: "Terai: Jestha–Ashadh | Mid-Hills: Shrawan–Bhadra | High Hills: Shrawan–Bhadra",
        harvestNe: "तराई: जेठ–असार | मध्यपहाड: साउन–भदौ | उच्च पहाड: साउन–भदौ",
        seedSpacingEn: "Seed rate: 25–35 kg/ha pole / 50–60 kg/ha bush (1.25–3 kg/ropani). Spacing: 75 × 30 cm (pole) / 45 × 15 cm (bush).",
        seedSpacingNe: "बीउ दर: १.२५–३ के.जी./रोपनी। दूरी: ७५ × ३० से.मी. (थाँक्रे) / ४५ × १५ से.मी. (झ्याङ्गे)।",
        fymHa: "20 t/ha", npkHa: "80–100 : 50–60 : 40 kg/ha",
        ropaniDoseEn: "FYM 1017 kg · Urea 7–8 kg · DAP 6–7 kg · MOP 3 kg",
        ropaniDoseNe: "गोठे मल १०१७ के.जी. · युरिया ७–८ के.जी. · डीएपी ६–७ के.जी. · पोटास ३ के.जी.",
        diseases: [
          {
            nameEn: "Halo Blight & Downy Mildew", nameNe: "ह्यालो डढुवा र डाउनी मिल्ड्यू",
            partsEn: "Leaves & pods", partsNe: "पात र कोसा",
            symEn: "Water-soaked spots surrounded by a yellow-green halo on leaves and greasy spots on pods.",
            symNe: "पातमा पहेंलो घेरा भएको भिजेको थोप्ला र कोसामा चिल्लो दाग देखिने।",
            ctrlEn: "Use certified disease-free seed, crop rotation, wide spacing, and AKC-advised Copper/Mancozeb sprays.",
            ctrlNe: "प्रमाणित निरोगी बीउ, बालीचक्र र उचित दूरी अपनाउने; कृषि ज्ञान केन्द्रको सल्लाहमा विषादी छर्ने।"
          },
          {
            nameEn: "Bean Common Mosaic Virus (BCMV) & Nematode", nameNe: "सिमीको मोज्याक भाइरस र जराको गाँठे जुका",
            partsEn: "Leaves & roots", partsNe: "पात र जरा",
            symEn: "Light and dark green mosaic mottling and downward leaf curling spread by aphids.",
            symNe: "पातमा हल्का र गाढा हरियो छिर्बिरे दाग र पात तलतिर बेरिने (लाहीबाट सर्ने)।",
            ctrlEn: "Control aphids early, rogue infected plants, and apply Trichoderma / Bacillus subtilis in soil.",
            ctrlNe: "सुरुमै लाही नियन्त्रण गर्ने, रोगी बोट उखेल्ने र माटोमा ट्राइकोडर्मा प्रयोग गर्ने।"
          }
        ],
        yieldEn: "Estimated 10 – 18 t/ha (500 – 900 kg/ropani).",
        yieldNe: "अनुमानित १० – १८ टन/हेक्टर (५०० – ९०० के.जी./रोपनी)।",
        storageEn: "Pick tender stringless pods before seeds bulge; keep cool and shaded.",
        storageNe: "भित्रको दाना छिप्पिनुअघि कलिलो कोसा टिपी चिसो छायाँमा राख्ने।",
        faqs: [
          { qEn: "Do pole beans like Trishuli Ghiu Simi need staking?", qNe: "त्रिशूली घिउ सिमीजस्ता लहरे जातलाई थाँक्रा चाहिन्छ?", aEn: "Yes, erect 2 m bamboo stakes at the 3–4 leaf stage for higher yield and clean pods.", aNe: "हो, ३–४ पाते भएपछि करिब २ मिटर अग्लो बाँसको थाँक्रा दिँदा उत्पादन बढ्छ र कोसा सफा रहन्छ।" }
        ]
      }),

      makeCrop({
        id: "pumpkin", en: "Pumpkin", ne: "फर्सी", roman: "Pharsi", sci: "Cucurbita moschata", icon: "🎃",
        category: "Vegetables", seasons: ["Spring", "Summer", "Monsoon", "Autumn", "Winter"], zones: ["Terai", "Mid-Hills", "High Hills"],
        varieties: "Madale Pharsi, Local Landraces, Arka Suryamukhi",
        descEn: "Hardy, long-storing cucurbit valued for both ripe fruits and tender shoots (फर्सीको मुन्टा).",
        descNe: "पाकेको फल र कलिलो मुन्टा दुवैका लागि उपयोगी लामो समय भण्डारण गर्न सकिने लहरे बाली।",
        waterEn: "Every 4–5 days in summer (70–80% FC)", waterNe: "गर्मीमा ४–५ दिनमा (७०–८०% चिस्यान)",
        rootEn: "45–60 cm", rootNe: "४५–६० से.मी.",
        tempEn: "20°C – 32°C", tempNe: "२०°–३२° से.",
        soilEn: "Well-drained sandy loam to clay loam.", soilNe: "पानी नजम्ने दोमट माटो।",
        plantEn: "Terai: Magh–Chaitra, Ashoj–Poush | Mid-Hills: Chaitra–Bhadra | High Hills: Ashadh–Bhadra",
        plantNe: "तराई: माघ–चैत, असोज–पुस | मध्यपहाड: चैत–भदौ | उच्च पहाड: असार–भदौ",
        harvestEn: "Terai: Jestha–Ashadh, Poush–Magh | Mid-Hills: Falgun–Shrawan | High Hills: Baisakh–Jestha",
        harvestNe: "तराई: जेठ–असार, पुस–माघ | मध्यपहाड: फागुन–साउन | उच्च पहाड: बैशाख–जेठ",
        seedSpacingEn: "Seed rate: 2–3 kg/ha (100–150 g/ropani). Spacing: 200–250 × 100 cm.",
        seedSpacingNe: "बीउ दर: २–३ के.जी./हेक्टर (१००–१५० ग्राम/रोपनी)। दूरी: २००–२५० × १०० से.मी.।",
        fymHa: "15–20 t/ha", npkHa: "80–100 : 40–60 : 40 kg/ha",
        ropaniDoseEn: "FYM 763–1017 kg · Urea 7–8 kg · DAP 4–7 kg · MOP 3 kg",
        ropaniDoseNe: "गोठे मल ७६३–१०१७ के.जी. · युरिया ७–८ के.जी. · डीएपी ४–७ के.जी. · पोटास ३ के.जी.",
        diseases: [
          {
            nameEn: "Powdery Mildew & Downy Mildew", nameNe: "खरानी रोग र डाउनी मिल्ड्यू",
            partsEn: "Leaves & stems", partsNe: "पात र लहरा",
            symEn: "White powdery coating or angular yellow-brown leaf spots.",
            symNe: "पातमा सेतो खरानी धुलो वा चारकुने पहेंलो–खैरो दाग देखिने।",
            ctrlEn: "Milk spray (1:9), neem oil, or Sulfur 80% WP (2 g/L) for powdery mildew; Metalaxyl + mancozeb for downy mildew (confirm with AKC).",
            ctrlNe: "खरानी रोगमा दूध पानी (१:९), नीम तेल वा सल्फर २ ग्राम/लि.; डाउनी मिल्ड्यूमा मेटालाक्सिल + म्यानकोजेब (कृषि ज्ञान केन्द्रको सल्लाहमा)।"
          },
          {
            nameEn: "Cucumber Mosaic Virus (CMV) & Fruit Fly", nameNe: "मोज्याक भाइरस र फल कुहाउने औंसा झिँगा",
            partsEn: "Leaves & developing fruits", partsNe: "पात र कलिलो फल",
            symEn: "Mottled leaves from aphids; oozing punctures and maggots inside young fruits.",
            symNe: "लाहीबाट पात छिर्बिरे हुने; झिँगाले खोपेर फलभित्र औंसा परी कुहिने।",
            ctrlEn: "Use Cue-lure pheromone traps for fruit flies, bag young fruits, and control aphids early.",
            ctrlNe: "औंसा झिँगाका लागि क्यु–ल्युर फेरोमोन पासो राख्ने, कलिलो फल झोलामा बेर्ने र लाही नियन्त्रण गर्ने।"
          }
        ],
        yieldEn: "Estimated 20 – 35 t/ha (1,000 – 1,750 kg/ropani).",
        yieldNe: "अनुमानित २० – ३५ टन/हेक्टर (१,००० – १,७५० के.जी./रोपनी)।",
        storageEn: "Harvest mature fruits with 5 cm stem attached; cure in sun 7–10 days and store in dry ventilated racks for months.",
        storageNe: "५ से.मी. भेट्नोसहित पाकेको फल टिपी ७–१० दिन घाममा सुकाएर सुख्खा हावा खेल्ने ठाउँमा महिनौंसम्म भण्डारण गर्ने।",
        faqs: [
          { qEn: "How can I make harvested pumpkins last for 4–6 months?", qNe: "फर्सीलाई ४–६ महिनासम्म नकुहिने गरी कसरी भण्डारण गर्ने?", aEn: "Leave 5 cm of woody stem attached when cutting, avoid bruising, and store off the floor in a dry airy room.", aNe: "काट्दा ५ से.मी. जति भेट्नो छोड्नुहोस्, चोट लाग्न नदिनुहोस् र भुइँमा नछुने गरी सुख्खा हावादार ठाउँमा राख्नुहोस्।" }
        ]
      }),

      makeCrop({
        id: "bitter-gourd", en: "Bitter Gourd", ne: "तीतो करेला", roman: "Tito Karela", sci: "Momordica charantia", icon: "🥒",
        category: "Vegetables", seasons: ["Spring", "Summer", "Monsoon", "Autumn"], zones: ["Terai", "Mid-Hills"],
        varieties: "Pali (F1), Green Long, Hirakani, Pusa Do Mausami",
        descEn: "High-value trellised summer cucurbit widely grown in Terai and Mid-Hills.",
        descNe: "तराई र मध्यपहाडमा थाँक्रा दिएर खेती गरिने उच्च मूल्यको लहरे तरकारी।",
        waterEn: "Every 4–5 days in summer (70–80% FC)", waterNe: "गर्मीमा ४–५ दिनमा (७०–८०% चिस्यान)",
        rootEn: "45–60 cm", rootNe: "४५–६० से.मी.",
        tempEn: "22°C – 35°C", tempNe: "२२°–३५° से.",
        soilEn: "Well-drained sandy loam to loam soil.", soilNe: "पानी नजम्ने बलौटे दोमट माटो।",
        plantEn: "Terai: Falgun–Chaitra, Ashadh–Shrawan | Mid-Hills: Chaitra–Jestha, Shrawan–Bhadra",
        plantNe: "तराई: फागुन–चैत, असार–साउन | मध्यपहाड: चैत–जेठ, साउन–भदौ",
        harvestEn: "Terai & Mid-Hills: Ashoj–Kartik, Poush–Magh, Jestha–Ashadh",
        harvestNe: "तराई र मध्यपहाड: असोज–कात्तिक, पुस–माघ, जेठ–असार",
        seedSpacingEn: "Seed rate: 3–4 kg/ha (150–200 g/ropani). Spacing: 150 × 60 cm on trellis.",
        seedSpacingNe: "बीउ दर: ३–४ के.जी./हेक्टर (१५०–२०० ग्राम/रोपनी)। दूरी: १५० × ६० से.मी. (थाँक्रामा)।",
        fymHa: "15–20 t/ha", npkHa: "80–100 : 40–60 : 40 kg/ha",
        ropaniDoseEn: "FYM 763–1017 kg · Urea 7–8 kg · DAP 4–7 kg · MOP 3 kg",
        ropaniDoseNe: "गोठे मल ७६३–१०१७ के.जी. · युरिया ७–८ के.जी. · डीएपी ४–७ के.जी. · पोटास ३ के.जी.",
        diseases: [
          {
            nameEn: "Powdery & Downy Mildew", nameNe: "खरानी रोग र डाउनी मिल्ड्यू",
            partsEn: "Leaves", partsNe: "पात",
            symEn: "White powdery spots or yellow angular leaf patches.",
            symNe: "पातमा सेतो धुलो वा चारकुने पहेंलो दाग देखिने।",
            ctrlEn: "Trellis vines for airflow, use raised beds; Sulfur (2 g/L) or milk spray for powdery mildew; Metalaxyl + mancozeb for downy mildew (verify with AKC).",
            ctrlNe: "हावा खेल्न थाँक्रा दिने र उठेको ड्याङ बनाउने; कृषि ज्ञान केन्द्रको सल्लाहमा उपचार गर्ने।"
          },
          {
            nameEn: "Cucurbit Fruit Fly & CMV", nameNe: "फल कुहाउने औंसा झिँगा र मोज्याक भाइरस",
            partsEn: "Fruits & leaves", partsNe: "फल र पात",
            symEn: "Young fruits ooze resin, yellow prematurely, and rot with maggots inside.",
            symNe: "कलिलो फलबाट चोप निस्कने, समयअगावै पहेंलो भई भित्र औंसा परेर कुहिने।",
            ctrlEn: "Install Cue-lure pheromone traps (10–15/ha), collect and bury infested fruits, and bag young fruits.",
            ctrlNe: "क्यु–ल्युर फेरोमोन पासो राख्ने, कुहिएका फल खाल्डोमा पुर्ने र कलिलो फल झोलामा बेर्ने।"
          }
        ],
        yieldEn: "Estimated 12 – 22 t/ha (600 – 1,100 kg/ropani).",
        yieldNe: "अनुमानित १२ – २२ टन/हेक्टर (६०० – १,१०० के.जी./रोपनी)।",
        storageEn: "Harvest tender green fruits before seeds harden; keep cool and humid.",
        storageNe: "बीउ छिप्पिनुअघि हरियो र कलिलो छँदै टिपी चिसो ठाउँमा राख्ने।",
        faqs: [
          { qEn: "Why do small bitter gourds turn yellow and drop early?", qNe: "कलिलो करेला पहेंलो भएर किन झर्छ?", aEn: "Usually fruit fly puncture or poor pollination. Hang Cue-lure traps and remove damaged fruits.", aNe: "प्रायः औंसा झिँगाको डसाइ वा परागसेचनको कमीले हुन्छ। क्यु–ल्युर पासो झुण्ड्याउनुहोस्।" }
        ]
      }),

      makeCrop({
        id: "bottle-gourd", en: "Bottle Gourd", ne: "लौका", roman: "Lauka", sci: "Lagenaria siceraria", icon: "🍐",
        category: "Vegetables", seasons: ["Spring", "Summer", "Monsoon", "Autumn"], zones: ["Terai", "Mid-Hills", "High Hills"],
        varieties: "Pusa Summer Prolific Long, Pusa Naveen, Arka Bahar",
        descEn: "Vigorous, high-yielding cucurbit grown on trellises or roofs across Nepal.",
        descNe: "नेपालभर थाँक्रा वा छानोमा चढाएर खेती गरिने धेरै फल्ने लहरे तरकारी।",
        waterEn: "Every 4–5 days in summer (70–80% FC)", waterNe: "गर्मीमा ४–५ दिनमा (७०–८०% चिस्यान)",
        rootEn: "45–60 cm", rootNe: "४५–६० से.मी.",
        tempEn: "20°C – 32°C", tempNe: "२०°–३२° से.",
        soilEn: "Deep, fertile, well-drained loam soil.", soilNe: "गहिरो, मलिलो र पानी नजम्ने दोमट माटो।",
        plantEn: "All zones: Falgun–Chaitra, Ashadh–Shrawan", plantNe: "सबै क्षेत्रमा: फागुन–चैत, असार–साउन",
        harvestEn: "All zones: Ashoj–Kartik, Poush–Magh, Jestha–Ashadh", harvestNe: "सबै क्षेत्रमा: असोज–कात्तिक, पुस–माघ, जेठ–असार",
        seedSpacingEn: "Seed rate: 3–4 kg/ha (150–200 g/ropani). Spacing: 200 × 75–100 cm.",
        seedSpacingNe: "बीउ दर: ३–४ के.जी./हेक्टर (१५०–२०० ग्राम/रोपनी)। दूरी: २०० × ७५–१०० से.मी.।",
        fymHa: "15–20 t/ha", npkHa: "80–100 : 40–60 : 40 kg/ha",
        ropaniDoseEn: "FYM 763–1017 kg · Urea 7–8 kg · DAP 4–7 kg · MOP 3 kg",
        ropaniDoseNe: "गोठे मल ७६३–१०१७ के.जी. · युरिया ७–८ के.जी. · डीएपी ४–७ के.जी. · पोटास ३ के.जी.",
        diseases: [
          {
            nameEn: "Powdery Mildew, Downy Mildew & CMV", nameNe: "खरानी रोग, डाउनी मिल्ड्यू र मोज्याक भाइरस",
            partsEn: "Leaves & vines", partsNe: "पात र लहरा",
            symEn: "White powdery spots, yellow angular blotches, or mosaic leaf mottling.",
            symNe: "पातमा सेतो धुलो, चारकुने पहेंलो दाग वा छिर्बिरे लक्षण देखिने।",
            ctrlEn: "Same IPM as bitter gourd: raised beds, Sulfur/milk spray for powdery mildew, Metalaxyl + mancozeb for downy mildew, and aphid/fruit fly traps.",
            ctrlNe: "तीतो करेलाजस्तै व्यवस्थापन: उठेको ड्याङ, सल्फर/दूध पानी, फेरोमोन पासो र कृषि ज्ञान केन्द्रको सल्लाहमा उपचार।"
          }
        ],
        yieldEn: "Estimated 20 – 35 t/ha (1,000 – 1,750 kg/ropani).",
        yieldNe: "अनुमानित २० – ३५ टन/हेक्टर (१,००० – १,७५० के.जी./रोपनी)।",
        storageEn: "Cut tender fruits with a sharp knife leaving 3–5 cm stalk; avoid fingernail scratches.",
        storageNe: "नङले नकोतरिने गरी धारिलो चक्कुले ३–५ से.मी. भेट्नोसहित कलिलो लौका काट्ने।",
        faqs: [
          { qEn: "How can I increase female flowers in bottle gourd?", qNe: "लौकामा पोथी फूल र फल कसरी बढाउने?", aEn: "Pinch off the main vine tip after 8–10 nodes to encourage fruit-bearing lateral branches.", aNe: "मुख्य लहरामा ८–१० आँख्ला आएपछि टुप्पा चिमोटिदिँदा फल लाग्ने हाँगाहरू बढी आउँछन्।" }
        ]
      }),

      makeCrop({
        id: "sweet-corn", en: "Sweet Corn", ne: "गुलियो मकै", roman: "Guliyo Makai", sci: "Zea mays var. saccharata", icon: "🌽",
        category: "Vegetables", seasons: ["Spring", "Summer", "Monsoon", "Autumn"], zones: ["Terai", "Mid-Hills"],
        varieties: "Sugar-75, Madhuri, Priya, Hybrids",
        descEn: "High-sugar specialty vegetable corn harvested at the milky stage for fresh boiling and roasting.",
        descNe: "ताजा उसिनेर वा पोलेर खानका लागि दूध पस्ने अवस्थामा टिपिने गुलियो जातको नगदे मकै।",
        waterEn: "Every 4–5 days in summer (70–80% FC)", waterNe: "गर्मीमा ४–५ दिनमा (७०–८०% चिस्यान)",
        rootEn: "60+ cm", rootNe: "६०+ से.मी.",
        tempEn: "18°C – 32°C", tempNe: "१८°–३२° से.",
        soilEn: "Well-drained, fertile loam soil.", soilNe: "पानी नजम्ने मलिलो दोमट माटो।",
        plantEn: "Terai: Ashoj–Kartik | Mid-Hills: Chaitra–Baisakh, Ashadh–Shrawan",
        plantNe: "तराई: असोज–कात्तिक | मध्यपहाड: चैत–बैशाख, असार–साउन",
        harvestEn: "Terai: Poush–Falgun | Mid-Hills: Shrawan–Bhadra",
        harvestNe: "तराई: पुस–फागुन | मध्यपहाड: साउन–भदौ",
        seedSpacingEn: "Seed rate: 10–12 kg/ha (500–600 g/ropani). Spacing: 60–75 × 25 cm. Isolate from field maize.",
        seedSpacingNe: "बीउ दर: १०–१२ के.जी./हेक्टर (५००–६०० ग्राम/रोपनी)। दूरी: ६०–७५ × २५ से.मी.। सामान्य मकैबाट टाढा रोप्ने।",
        fymHa: "20 t/ha", npkHa: "120-60-60 kg/ha",
        ropaniDoseEn: "FYM 1017 kg · Urea 11 kg · DAP 7 kg · MOP 5 kg",
        ropaniDoseNe: "गोठे मल १०१७ के.जी. · युरिया ११ के.जी. · डीएपी ७ के.जी. · पोटास ५ के.जी.",
        diseases: [
          {
            nameEn: "Common Smut & Downy Mildew", nameNe: "गुलियो मकैको कालो पोके र डाउनी मिल्ड्यू",
            partsEn: "Ears, tassels & leaves", partsNe: "घोगा, धानचमर र पात",
            symEn: "Silvery-white tumor-like galls turning into black spore powder; pale yellow leaf streaks.",
            symNe: "घोगा वा बोटमा सेतो गाँठा बनी पछि कालो धुलो निस्कने; पातमा पहेंलो धर्सा देखिने।",
            ctrlEn: "Remove and bury galls before they burst, avoid excess Urea, rotate crops, and plant resistant hybrids.",
            ctrlNe: "गाँठा फुट्नुअघि नै उखेलेर पुर्ने, युरिया धेरै नहाल्ने, बालीचक्र अपनाउने र अवरोधक हाइब्रिड लगाउने।"
          }
        ],
        yieldEn: "Estimated 10 – 15 t/ha (500 – 750 kg/ropani) fresh green cobs.",
        yieldNe: "अनुमानित १० – १५ टन/हेक्टर (५०० – ७५० के.जी./रोपनी) हरियो घोगा।",
        storageEn: "Harvest 18–21 days after silking when kernels squirt milky juice; keep cool immediately to preserve sweetness.",
        storageNe: "जुँगा निस्किएको १८–२१ दिनमा दाना थिच्दा दूध निस्कने बेला टिप्ने र गुलियोपन जोगाउन चिसोमा राख्ने।",
        faqs: [
          { qEn: "Why must sweet corn be isolated from regular field maize?", qNe: "गुलियो मकैलाई सामान्य मकैभन्दा टाढा किन रोप्नुपर्छ?", aEn: "Cross-pollination from regular maize turns sweet corn kernels starchy instead of sweet.", aNe: "सामान्य मकैको परागसेचन भएमा गुलियो मकैको दाना गुलियो नभई खस्रो र खल्लो बन्छ।" }
        ]
      }),

      makeCrop({
        id: "cauliflower", en: "Cauliflower", ne: "काउली", roman: "Kauli", sci: "Brassica oleracea var. botrytis", icon: "🥦",
        category: "Vegetables", seasons: ["Autumn", "Winter", "Spring"], zones: ["Terai", "Mid-Hills", "High Hills"],
        varieties: "Kathmandu Local, Snowball-16, Silver Cup-60 (F1), White Top, Rami",
        descEn: "Major cool-season cole crop forming compact white curds; requires Boron (Borax) in Nepal's hills.",
        descNe: "हिउँद तथा शरद यामको प्रमुख तरकारी; पहाडी माटोमा बोरोन (बोरेक्स) को विशेष महत्व हुन्छ।",
        waterEn: "Every 4–5 days (75–85% FC; avoid overhead watering)", waterNe: "४–५ दिनमा (७५–८५% चिस्यान; माथिबाट पात भिज्ने गरी नहाल्ने)",
        rootEn: "30–45 cm", rootNe: "३०–४५ से.मी.",
        tempEn: "14°C – 22°C for curd formation", tempNe: "गुभो लाग्न १४°–२२° से.",
        soilEn: "Fertile, well-drained loam to clay loam rich in organic matter.", soilNe: "मलिलो, पानी नजम्ने दोमट माटो।",
        plantEn: "Terai: Ashadh–Shrawan (early), Ashoj–Kartik (mid/late) | Mid-Hills: Shrawan–Bhadra | High Hills: Chaitra–Ashadh",
        plantNe: "तराई: असार–साउन (अगुवा), असोज–कात्तिक (मध्य/पछौटे) | मध्यपहाड: साउन–भदौ | उच्च पहाड: चैत–असार",
        harvestEn: "Terai: Ashoj–Kartik (early), Poush–Falgun (mid/late) | Mid-Hills: Ashoj–Bhadra | High Hills: Shrawan–Bhadra",
        harvestNe: "तराई: असोज–कात्तिक (अगुवा), पुस–फागुन (मध्य/पछौटे) | मध्यपहाड: असोज–भदौ | उच्च पहाड: साउन–भदौ",
        seedSpacingEn: "Seed rate: 400–500 g/ha (20–25 g/ropani). Spacing: 60 × 45 cm (early 45 × 45 cm).",
        seedSpacingNe: "बीउ दर: ४००–५०० ग्राम/हेक्टर (२०–२५ ग्राम/रोपनी)। दूरी: ६० × ४५ से.मी.।",
        fymHa: "20 t/ha", npkHa: "100–120 : 60–80 : 40–60 kg/ha (+10–15 kg Borax/ha)",
        ropaniDoseEn: "FYM 1017 kg · Urea 8–10 kg · DAP 7–9 kg · MOP 3–5 kg (+0.5–0.75 kg Borax if deficient)",
        ropaniDoseNe: "गोठे मल १०१७ के.जी. · युरिया ८–१० के.जी. · डीएपी ७–९ के.जी. · पोटास ३–५ के.जी. (+बोरेक्स ०.५ के.जी.)",
        diseases: [
          {
            nameEn: "Black Rot & Downy Mildew", nameNe: "कालो कुहिने रोग (Black Rot) र डाउनी मिल्ड्यू",
            partsEn: "Leaf margins, veins & curds", partsNe: "पातको किनारा, नसा र गुभो",
            symEn: "V-shaped yellow lesions from leaf edges with blackened veins (Black rot); yellow spots with white mold below (Downy mildew).",
            symNe: "पातको किनाराबाट V आकारको पहेंलो दाग र कालो नसा देखिने; पातमुनि सेतो ढुसी लाग्ने।",
            ctrlEn: "Use certified seed, 2–3 yr non-brassica rotation, avoid overhead irrigation; consult AKC for Copper oxychloride (3 g/L) or Metalaxyl + mancozeb.",
            ctrlNe: "प्रमाणित बीउ, २–३ वर्षे बालीचक्र अपनाउने र माथिबाट सिँचाइ नगर्ने; कृषि ज्ञान केन्द्रको सल्लाहमा उपचार गर्ने।"
          },
          {
            nameEn: "Sclerotinia Rot & Boron Deficiency (Hollow Stem)", nameNe: "सेतो ढुसी सडन र बोरोन कमी (खोक्रो डाँठ)",
            partsEn: "Stem, base & curd", partsNe: "डाँठ, फेद र गुभो",
            symEn: "Watery soft rot with white cottony mold and black sclerotia; Boron shortage causes brown curd spots and hollow stems.",
            symNe: "फेदमा सेतो कपासजस्तो ढुसी र कालो गिर्खा; बोरोन कमीले डाँठ खोक्रो र गुभो खैरो हुने।",
            ctrlEn: "Apply Borax in soil before planting, remove infected plants, use Trichoderma, and rotate crops.",
            ctrlNe: "रोप्नुअघि माटोमा बोरेक्स हाल्ने, रोगी बोट हटाउने, ट्राइकोडर्मा र बालीचक्र अपनाउने।"
          }
        ],
        yieldEn: "Estimated 18 – 28 t/ha (900 – 1,400 kg/ropani).",
        yieldNe: "अनुमानित १८ – २८ टन/हेक्टर (९०० – १,४०० के.जी./रोपनी)।",
        storageEn: "Tie outer leaves over curds (blanching) 4–5 days before harvest for snow-white curds; cut with 3–4 wrapper leaves.",
        storageNe: "सेतो र सफा गुभोका लागि टिप्नु ४–५ दिनअघि बाहिरी पातले गुभो छोपिदिने र ३–४ पातसहित काट्ने।",
        faqs: [
          { qEn: "Why does cauliflower stem become hollow and curd turn brown?", qNe: "काउलीको डाँठ किन खोक्रो हुन्छ र गुभो खैरो देखिन्छ?", aEn: "Boron deficiency, common in Nepal's hill soils. Mix 0.5–0.75 kg Borax per ropani into soil before planting.", aNe: "पहाडी माटोमा प्रायः देखिने बोरोन तत्वको कमीले हुन्छ। रोप्नुअघि प्रति रोपनी ०.५–०.७५ के.जी. बोरेक्स माटोमा मिलाउनुहोस्।" }
        ]
      }),

      makeCrop({
        id: "cabbage", en: "Cabbage", ne: "बन्दागोभी", roman: "Bandagobhi", sci: "Brassica oleracea var. capitata", icon: "🥬",
        category: "Vegetables", seasons: ["Autumn", "Winter", "Spring"], zones: ["Terai", "Mid-Hills", "High Hills"],
        varieties: "Copenhagen Market, Pride of India, Green Coronet (F1), Golden Acre",
        descEn: "Hardy leafy head vegetable well suited for transport and multi-season hill production.",
        descNe: "ढुवानी गर्न सजिलो र पहाड तथा तराईमा व्यावसायिक खेती गरिने पातदार डल्ले तरकारी।",
        waterEn: "Every 4–5 days (75–85% FC; steady water prevents head splitting)", waterNe: "४–५ दिनमा (७५–८५% चिस्यान; नियमित सिँचाइले डल्लो फुट्न दिँदैन)",
        rootEn: "30–45 cm", rootNe: "३०–४५ से.मी.",
        tempEn: "15°C – 22°C", tempNe: "१५°–२२° से.",
        soilEn: "Fertile, moisture-retentive loam to clay loam.", soilNe: "मलिलो र चिस्यान अड्याउने दोमट माटो।",
        plantEn: "Terai: Ashadh–Shrawan, Kartik–Mangsir | Mid-Hills: Shrawan–Bhadra | High Hills: Chaitra–Jestha",
        plantNe: "तराई: असार–साउन, कात्तिक–मंसिर | मध्यपहाड: साउन–भदौ | उच्च पहाड: चैत–जेठ",
        harvestEn: "Terai: Ashoj–Kartik, Poush–Falgun | Mid-Hills: Ashoj–Bhadra | High Hills: Shrawan–Bhadra",
        harvestNe: "तराई: असोज–कात्तिक, पुस–फागुन | मध्यपहाड: असोज–भदौ | उच्च पहाड: साउन–भदौ",
        seedSpacingEn: "Seed rate: 400–500 g/ha (20–25 g/ropani). Spacing: 45–60 × 45 cm.",
        seedSpacingNe: "बीउ दर: ४००–५०० ग्राम/हेक्टर (२०–२५ ग्राम/रोपनी)। दूरी: ४५–६० × ४५ से.मी.।",
        fymHa: "20 t/ha", npkHa: "100–120 : 60–80 : 40–60 kg/ha",
        ropaniDoseEn: "FYM 1017 kg · Urea 8–10 kg · DAP 7–9 kg · MOP 3–5 kg",
        ropaniDoseNe: "गोठे मल १०१७ के.जी. · युरिया ८–१० के.जी. · डीएपी ७–९ के.जी. · पोटास ३–५ के.जी.",
        diseases: [
          {
            nameEn: "Diamondback Moth (DBM) & Black Rot", nameNe: "हीरा ढाडे पुतली (DBM) र कालो कुहिने रोग",
            partsEn: "Leaves & heads", partsNe: "पात र बन्दाको डल्लो",
            symEn: "Small caterpillars chew holes leaving transparent leaf windows; V-shaped yellow lesions with black veins from Black rot.",
            symNe: "साना झुसिलकीराले पातमा झ्यालजस्तो प्वाल पार्ने; पातको किनाराबाट V आकारको पहेंलो दाग देखिने।",
            ctrlEn: "Use pheromone traps, Bt (Bacillus thuringiensis) or neem sprays for DBM; certified seed and 3-yr rotation for Black rot.",
            ctrlNe: "फेरोमोन पासो, Bt जैविक विषादी वा नीम तेल छर्ने; कालो कुहिने रोगमा प्रमाणित बीउ र बालीचक्र अपनाउने।"
          }
        ],
        yieldEn: "Estimated 25 – 40 t/ha (1,250 – 2,000 kg/ropani).",
        yieldNe: "अनुमानित २५ – ४० टन/हेक्टर (१,२५० – २,००० के.जी./रोपनी)।",
        storageEn: "Harvest when heads feel firm and solid; avoid heavy watering right before harvest to prevent splitting.",
        storageNe: "डल्लो कसिलो र खँदिलो भएपछि काट्ने; डल्लो फुट्न नदिन काट्नुअघि धेरै सिँचाइ नगर्ने।",
        faqs: [
          { qEn: "Why do mature cabbage heads split open in the field?", qNe: "बन्दाको डल्लो खेतमै किन फुट्छ?", aEn: "Sudden heavy watering or rain after a dry spell when heads are mature. Keep moisture even and harvest promptly.", aNe: "सुख्खापछि एक्कासि धेरै पानी पर्दा वा सिँचाइ गर्दा छिप्पिएको डल्लो फुट्छ। समयमै बाली काट्नुहोस्।" }
        ]
      }),

      makeCrop({
        id: "broccoli", en: "Broccoli", ne: "ब्रोकाउली", roman: "Broccoli", sci: "Brassica oleracea var. italica", icon: "🥦",
        category: "Vegetables", seasons: ["Autumn", "Winter"], zones: ["Terai", "Mid-Hills", "High Hills"],
        varieties: "Green Pia, Calabrese, Centauro (F1)",
        descEn: "Nutrient-dense green cole crop producing a central head plus secondary side spears after first cut.",
        descNe: "मुख्य गुभो काटेपछि छेउबाट साना मुना (स्पियर्स) समेत फल्ने पोषिलो हरियो तरकारी।",
        waterEn: "Every 4–5 days (75–85% FC)", waterNe: "४–५ दिनमा (७५–८५% चिस्यान)",
        rootEn: "30–45 cm", rootNe: "३०–४५ से.मी.",
        tempEn: "14°C – 22°C", tempNe: "१४°–२२° से.",
        soilEn: "Fertile, well-drained loam rich in organic matter.", soilNe: "मलिलो र पानी नजम्ने दोमट माटो।",
        plantEn: "All zones: Shrawan–Ashoj", plantNe: "सबै क्षेत्रमा: साउन–असोज",
        harvestEn: "All zones: Ashoj–Bhadra (Autumn through Spring depending on altitude)", harvestNe: "सबै क्षेत्रमा: असोज–भदौ (उचाइ अनुसार शरददेखि वसन्तसम्म)",
        seedSpacingEn: "Seed rate: 400–500 g/ha (20–25 g/ropani). Spacing: 60 × 45 cm.",
        seedSpacingNe: "बीउ दर: ४००–५०० ग्राम/हेक्टर (२०–२५ ग्राम/रोपनी)। दूरी: ६० × ४५ से.मी.।",
        fymHa: "20 t/ha", npkHa: "100–120 : 60–80 : 40–60 kg/ha",
        ropaniDoseEn: "FYM 1017 kg · Urea 8–10 kg · DAP 7–9 kg · MOP 3–5 kg",
        ropaniDoseNe: "गोठे मल १०१७ के.जी. · युरिया ८–१० के.जी. · डीएपी ७–९ के.जी. · पोटास ३–५ के.जी.",
        diseases: [
          {
            nameEn: "Black Rot, Downy Mildew & Sclerotia Rot", nameNe: "कालो कुहिने रोग, डाउनी मिल्ड्यू र सेतो ढुसी",
            partsEn: "Leaves, stems & flower heads", partsNe: "पात, डाँठ र गुभो",
            symEn: "Same brassica symptoms as cauliflower: V-shaped yellow leaf margins, downy mold, or watery stem rot.",
            symNe: "काउलीजस्तै पातको किनारा पहेंलो हुने, पातमुनि सेतो ढुसी वा डाँठ कुहिने।",
            ctrlEn: "Same management as cauliflower: certified seed, 2–3 yr rotation, raised beds, and AKC-verified sprays.",
            ctrlNe: "काउलीजस्तै व्यवस्थापन: प्रमाणित बीउ, २–३ वर्षे बालीचक्र, उठेको ड्याङ र कृषि ज्ञान केन्द्रको सल्लाह।"
          }
        ],
        yieldEn: "Estimated 12 – 18 t/ha (600 – 900 kg/ropani).",
        yieldNe: "अनुमानित १२ – १८ टन/हेक्टर (६०० – ९०० के.जी./रोपनी)।",
        storageEn: "Cut compact dark-green heads before yellow flowers open; cool immediately after harvest.",
        storageNe: "पहेंलो फूल खुल्नुअघि कसिलो गाढा हरियो गुभो काट्ने र तुरुन्त चिसो ठाउँमा राख्ने।",
        faqs: [
          { qEn: "Does broccoli grow again after cutting the main head?", qNe: "मुख्य गुभो काटेपछि ब्रोकाउली फेरि फल्छ?", aEn: "Yes! Leave the plant in the field and side shoots will produce smaller harvestable spears for several weeks.", aNe: "हो! मुख्य गुभो काटेपछि बोट नउखेल्नुहोस्, पातको कापबाट साना गुभोहरू हप्तौंसम्म पलाइरहन्छन्।" }
        ]
      }),

      makeCrop({
        id: "carrot", en: "Carrot", ne: "गाजर", roman: "Gajar", sci: "Daucus carota", icon: "🥕",
        category: "Roots & Tubers", seasons: ["Autumn", "Winter"], zones: ["Terai", "Mid-Hills"],
        varieties: "New Kuroda, Nantes, Early Nantes",
        descEn: "Vitamin-A rich root vegetable requiring deep, stone-free, loose soil for straight roots.",
        descNe: "सिधा र चिल्लो जराका लागि गहिरो, ढुङ्गा नभएको खुकुलो माटो चाहिने भिटामिन–ए युक्त जरे तरकारी।",
        waterEn: "Every 4–5 days (75–85% FC; steady moisture prevents root cracking)", waterNe: "४–५ दिनमा (७५–८५% चिस्यान; नियमित सिँचाइले गाजर फुट्न दिँदैन)",
        rootEn: "30–45 cm (Deeply dug soil, avoid fresh undecomposed manure)", rootNe: "३०–४५ से.मी. (गहिरो खनजोत, काँचो गोबर नहाल्ने)",
        tempEn: "15°C – 22°C", tempNe: "१५°–२२° से.",
        soilEn: "Deep, loose, stone-free sandy loam.", soilNe: "गहिरो, खुकुलो र ढुङ्गा नभएको बलौटे दोमट माटो।",
        plantEn: "Terai: Shrawan–Ashoj | Mid-Hills: Shrawan–Bhadra", plantNe: "तराई: साउन–असोज | मध्यपहाड: साउन–भदौ",
        harvestEn: "Terai & Mid-Hills: Ashoj–Falgun", harvestNe: "तराई र मध्यपहाड: असोज–फागुन",
        seedSpacingEn: "Seed rate: 5–6 kg/ha (250–300 g/ropani). Spacing: 30 × 5–8 cm (thin seedlings early).",
        seedSpacingNe: "बीउ दर: ५–६ के.जी./हेक्टर (२५०–३०० ग्राम/रोपनी)। दूरी: ३० × ५–८ से.मी. (बेर्ना पातलो पार्ने)।",
        fymHa: "15 t/ha (well-rotted)", npkHa: "60-40-40 kg/ha",
        ropaniDoseEn: "FYM 763 kg (well-rotted) · Urea 5 kg · DAP 4 kg · MOP 3 kg",
        ropaniDoseNe: "पाकेको गोठे मल ७६३ के.जी. · युरिया ५ के.जी. · डीएपी ४ के.जी. · पोटास ३ के.जी.",
        diseases: [
          {
            nameEn: "Alternaria Leaf Spot & Root-Knot Nematode", nameNe: "अल्टरनेरिया पात थोप्ला र जराको गाँठे जुका",
            partsEn: "Foliage & taproot", partsNe: "पात र मुख्य जरा",
            symEn: "Dark brown-black spots on leaves; forked or bumpy knotted roots from nematodes or fresh manure.",
            symNe: "पातमा गाढा खैरो–कालो थोप्ला; जुका वा काँचो मलले जरा दोब्रिने वा गाँठा पर्ने।",
            ctrlEn: "Use well-rotted FYM only, rotate crops, remove crop debris, apply Trichoderma; consult AKC for Mancozeb (2.5 g/L).",
            ctrlNe: "राम्ररी पाकेको गोठे मल मात्र हाल्ने, बालीचक्र र ट्राइकोडर्मा अपनाउने; कृषि ज्ञान केन्द्रको सल्लाहमा उपचार गर्ने।"
          }
        ],
        yieldEn: "Estimated 15 – 25 t/ha (750 – 1,250 kg/ropani).",
        yieldNe: "अनुमानित १५ – २५ टन/हेक्टर (७५० – १,२५० के.जी./रोपनी)।",
        storageEn: "Pull roots when 2.5–3.5 cm thick at crown; twist off tops immediately to keep roots crisp.",
        storageNe: "माथिल्लो भाग २.५–३.५ से.मी. मोटो भएपछि उखेल्ने र जरा ओइलाउन नदिन पात तुरुन्त बटारेर हटाउने।",
        faqs: [
          { qEn: "Why do carrots grow forked or hairy?", qNe: "गाजर किन दोब्रिन्छ वा रौँजस्ता जरा आउँछन्?", aEn: "Fresh undecomposed manure, hard clods/stones, or nematode damage. Always use well-rotted compost in deeply loosened soil.", aNe: "काँचो गोबर मल, साह्रो डल्ला/ढुङ्गा वा जुकाको असरले हुन्छ। गहिरो खनजोत गरी राम्ररी पाकेको मल मात्र हाल्नुहोस्।" }
        ]
      }),

      makeCrop({
        id: "beetroot", en: "Beetroot", ne: "चुकन्दर", roman: "Chukandar", sci: "Beta vulgaris", icon: "🟣",
        category: "Roots & Tubers", seasons: ["Autumn", "Winter"], zones: ["Terai", "Mid-Hills"],
        varieties: "Detroit Dark Red, Crimson Globe",
        descEn: "Cool-season red root crop valued for salads, juice, and high market returns.",
        descNe: "सलाद र जुसका लागि उपयोगी हिउँदे रातो कन्दमूल बाली।",
        waterEn: "Every 4–5 days (75–85% FC)", waterNe: "४–५ दिनमा (७५–८५% चिस्यान)",
        rootEn: "30–45 cm", rootNe: "३०–४५ से.मी.",
        tempEn: "15°C – 22°C", tempNe: "१५°–२२° से.",
        soilEn: "Deep, well-drained loam to sandy loam; dislikes strongly acidic soil.", soilNe: "गहिरो, पानी नजम्ने दोमट माटो (अम्लीय माटो मन पराउँदैन)।",
        plantEn: "Terai: Ashoj–Kartik (also Bhadra–Ashoj in Mid-Hills)", plantNe: "तराई: असोज–कात्तिक (मध्यपहाडमा भदौ–असोज)",
        harvestEn: "Terai: Poush–Falgun", harvestNe: "तराई: पुस–फागुन",
        seedSpacingEn: "Seed rate: 8–10 kg/ha (400–500 g/ropani). Spacing: 30–45 × 10 cm (thin multi-germ clusters).",
        seedSpacingNe: "बीउ दर: ८–१० के.जी./हेक्टर (४००–५०० ग्राम/रोपनी)। दूरी: ३०–४५ × १० से.मी. (एकै ठाउँ उम्रेका बेर्ना पातलो पार्ने)।",
        fymHa: "15–20 t/ha", npkHa: "60–80 : 40 : 40 kg/ha",
        ropaniDoseEn: "FYM 763–1017 kg · Urea 5–7 kg · DAP 4 kg · MOP 3 kg",
        ropaniDoseNe: "गोठे मल ७६३–१०१७ के.जी. · युरिया ५–७ के.जी. · डीएपी ४ के.जी. · पोटास ३ के.जी.",
        diseases: [
          {
            nameEn: "Cercospora & Alternaria Leaf Spot", nameNe: "सर्कोस्पोरा र अल्टरनेरिया पात थोप्ला",
            partsEn: "Leaves", partsNe: "पात",
            symEn: "Small circular tan spots with reddish-purple borders on older leaves.",
            symNe: "छिप्पिएको पातमा रातो–बैजनी किनारा भएका साना खैरा थोप्ला देखिने।",
            ctrlEn: "Rotate crops, remove old infected leaves, avoid crowding; consult AKC for Mancozeb (2.5 g/L).",
            ctrlNe: "बालीचक्र अपनाउने, रोगी पात हटाउने र कृषि ज्ञान केन्द्रको सल्लाहमा म्यानकोजेब (२.५ ग्राम/लि.) छर्ने।"
          }
        ],
        yieldEn: "Estimated 15 – 22 t/ha (750 – 1,100 kg/ropani).",
        yieldNe: "अनुमानित १५ – २२ टन/हेक्टर (७५० – १,१०० के.जी./रोपनी)।",
        storageEn: "Harvest when roots reach 5–7 cm diameter; leave 2–3 cm of leaf stalks when trimming to prevent color bleeding.",
        storageNe: "५–७ से.मी. मोटो भएपछि उखेल्ने र रङ नबगोस् भन्नका लागि २–३ से.मी. डाँठ छोडेर पात काट्ने।",
        faqs: [
          { qEn: "Why do several beetroot seedlings emerge from a single seed?", qNe: "चुकन्दरको एउटै बीउबाट धेरै बेर्ना किन उम्रिन्छन्?", aEn: "Each beetroot seed ball contains 2–4 seeds. Thin to one strong seedling every 10 cm when 4–5 cm tall.", aNe: "चुकन्दरको एउटै दानाभित्र २–४ वटा बीउ हुन्छन्। बेर्ना ४–५ से.मी. अग्लो भएपछि १० से.मी. फरकमा एउटा मात्र बलियो बोट राख्नुहोस्।" }
        ]
      }),

      makeCrop({
        id: "radish", en: "Radish", ne: "मूला", roman: "Mula", sci: "Raphanus sativus", icon: "🥬",
        category: "Roots & Tubers", seasons: ["Autumn", "Winter", "Spring", "Monsoon"], zones: ["Terai", "Mid-Hills", "High Hills"],
        varieties: "Mino Early, Forty Days (Chalis Dine), Tokinashi, Pyuthane Red",
        descEn: "Quick-maturing root vegetable ready in just 40–50 days, allowing multiple sequential sowings.",
        descNe: "छरेको ४०–५० दिनमै तयार हुने छिटो फल्ने जरे तरकारी जसलाई पटक–पटक छर्न सकिन्छ।",
        waterEn: "Every 3–4 days (75–85% FC; steady moisture prevents pithiness)", waterNe: "३–४ दिनमा (७५–८५% चिस्यान; नियमित सिँचाइले मूला धोक्रो हुँदैन)",
        rootEn: "30–45 cm", rootNe: "३०–४५ से.मी.",
        tempEn: "12°C – 25°C", tempNe: "१२°–२५° से.",
        soilEn: "Loose, friable sandy loam soil.", soilNe: "खुकुलो बलौटे दोमट माटो।",
        plantEn: "All zones: Shrawan–Magh (repeated sowings)", plantNe: "सबै क्षेत्रमा: साउन–माघ (पटक–पटक छर्ने)",
        harvestEn: "40–50 days after sowing", harvestNe: "छरेको ४०–५० दिनमा",
        seedSpacingEn: "Seed rate: 8–10 kg/ha (400–500 g/ropani). Spacing: 30 × 10–15 cm.",
        seedSpacingNe: "बीउ दर: ८–१० के.जी./हेक्टर (४००–५०० ग्राम/रोपनी)। दूरी: ३० × १०–१५ से.मी.।",
        fymHa: "15 t/ha", npkHa: "60-40-40 kg/ha",
        ropaniDoseEn: "FYM 763 kg · Urea 5 kg · DAP 4 kg · MOP 3 kg (top-dress Urea early at 15–20 DAS)",
        ropaniDoseNe: "गोठे मल ७६३ के.जी. · युरिया ५ के.जी. · डीएपी ४ के.जी. · पोटास ३ के.जी. (छरेको १५–२० दिनमा युरिया टपड्रेस)",
        diseases: [
          {
            nameEn: "Damping-Off & Root-Knot Nematode", nameNe: "बेर्ना कुहिने रोग (Damping-off) र जराको गाँठे जुका",
            partsEn: "Seedling base & taproot", partsNe: "बेर्नाको फेद र जरा",
            symEn: "Seedlings topple at soil line; knobby root galls from nematodes.",
            symNe: "बेर्ना माटोको सतहबाट कुहिएर ढल्ने; जुकाका कारण जरामा गाँठा पर्ने।",
            ctrlEn: "Use raised beds, good drainage, Trichoderma, crop rotation; consult AKC for Blitox drench if needed.",
            ctrlNe: "उठेको ड्याङ, पानी निकास, ट्राइकोडर्मा र बालीचक्र अपनाउने; कृषि ज्ञान केन्द्रको सल्लाहमा उपचार गर्ने।"
          }
        ],
        yieldEn: "Estimated 15 – 25 t/ha (750 – 1,250 kg/ropani).",
        yieldNe: "अनुमानित १५ – २५ टन/हेक्टर (७५० – १,२५० के.जी./रोपनी)।",
        storageEn: "Harvest promptly at 40–50 days before roots turn spongy/pithy; wash gently in clean water.",
        storageNe: "मूला धोक्रो/छिप्पिनुअघि ४०–५० दिनमै उखेल्ने र सफा पानीले बिस्तारै पखाल्ने।",
        faqs: [
          { qEn: "Why does radish become hollow/spongy inside?", qNe: "मूला भित्रबाट धोक्रो र कपासजस्तो किन हुन्छ?", aEn: "Delayed harvesting, moisture stress, or high temperature. Harvest within 40–50 days and water every 3–4 days.", aNe: "बाली उखेल्न ढिलो हुँदा, पानीको कमी वा बढी गर्मीले हुन्छ। ४०–५० दिनमै उखेल्नुहोस् र नियमित सिँचाइ गर्नुहोस्।" }
        ]
      }),

      makeCrop({
        id: "turnip", en: "Turnip", ne: "सलगम", roman: "Salgam", sci: "Brassica rapa var. rapa", icon: "🌱",
        category: "Roots & Tubers", seasons: ["Autumn", "Winter"], zones: ["Terai", "Mid-Hills", "High Hills"],
        varieties: "Purple Top White Globe, Kathmandu Red",
        descEn: "Fast-growing cool-season globe root vegetable prized for tender roots and edible tops.",
        descNe: "कलिलो गानो र साग दुवैका लागि उपयोगी छिटो बढ्ने हिउँदे कन्दमूल बाली।",
        waterEn: "Every 4–5 days (75–85% FC)", waterNe: "४–५ दिनमा (७५–८५% चिस्यान)",
        rootEn: "30–45 cm", rootNe: "३०–४५ से.मी.",
        tempEn: "12°C – 22°C", tempNe: "१२°–२२° से.",
        soilEn: "Well-drained loam soil with pH > 6.5 to prevent clubroot.", soilNe: "पानी नजम्ने दोमट माटो (गाँठे रोग रोक्न pH ६.५ भन्दा माथि)।",
        plantEn: "All zones: Ashoj–Kartik", plantNe: "सबै क्षेत्रमा: असोज–कात्तिक",
        harvestEn: "All zones: Poush–Falgun (or 50–65 days after sowing)", harvestNe: "सबै क्षेत्रमा: पुस–फागुन (वा छरेको ५०–६५ दिनमा)",
        seedSpacingEn: "Seed rate: 3–4 kg/ha (150–200 g/ropani). Spacing: 30 × 10–15 cm.",
        seedSpacingNe: "बीउ दर: ३–४ के.जी./हेक्टर (१५०–२०० ग्राम/रोपनी)। दूरी: ३० × १०–१५ से.मी.।",
        fymHa: "15–20 t/ha", npkHa: "60–80 : 40 : 40 kg/ha",
        ropaniDoseEn: "FYM 763–1017 kg · Urea 5–7 kg · DAP 4 kg · MOP 3 kg",
        ropaniDoseNe: "गोठे मल ७६३–१०१७ के.जी. · युरिया ५–७ के.जी. · डीएपी ४ के.जी. · पोटास ३ के.जी.",
        diseases: [
          {
            nameEn: "Clubroot & Black Rot", nameNe: "गाँठे रोग (Clubroot) र कालो कुहिने रोग",
            partsEn: "Roots & leaves", partsNe: "जरा र पात",
            symEn: "Swollen club-like malformed roots causing daytime wilting; V-shaped yellow leaf margins.",
            symNe: "जरा सुन्निएर भद्दा गाँठा पर्ने र दिउँसो बोट ओइलाउने; पातको किनारा पहेंलो हुने।",
            ctrlEn: "Apply agricultural lime (5 t/ha) to raise soil pH > 6.5, follow 5-year brassica rotation, and use resistant varieties.",
            ctrlNe: "माटोको pH ६.५ भन्दा माथि पुर्‍याउन कृषि चुन (५ टन/हेक्टर) हाल्ने, ५ वर्षे बालीचक्र र अवरोधक जात अपनाउने।"
          }
        ],
        yieldEn: "Estimated 15 – 22 t/ha (750 – 1,100 kg/ropani).",
        yieldNe: "अनुमानित १५ – २२ टन/हेक्टर (७५० – १,१०० के.जी./रोपनी)।",
        storageEn: "Harvest when bulbs are 5–8 cm wide and tender; trim leaves and store cool.",
        storageNe: "गानो ५–८ से.मी. चौडा र कलिलो छँदै उखेली पात काटेर चिसो ठाउँमा राख्ने।",
        faqs: [
          { qEn: "How do I manage Clubroot disease in turnip and mustard greens?", qNe: "सलगम र रायोमा लाग्ने गाँठे रोग (Clubroot) कसरी नियन्त्रण गर्ने?", aEn: "Apply agricultural lime to raise soil pH above 6.5 and avoid planting any brassica crop on that plot for 5 years.", aNe: "माटोको अम्लीयपन घटाउन (pH > ६.५) कृषि चुन हाल्नुहोस् र ५ वर्षसम्म सो जग्गामा काउली/बन्दा/रायो/सलगम नरोप्नुहोस्।" }
        ]
      }),

      makeCrop({
        id: "onion", en: "Onion", ne: "प्याज", roman: "Pyaj", sci: "Allium cepa", icon: "🧅",
        category: "Roots & Tubers", seasons: ["Spring", "Autumn", "Winter"], zones: ["Terai", "Mid-Hills"],
        varieties: "Red Creole, Nasik Red (N-53), AgriFound Dark Red",
        descEn: "Essential bulb crop cultivated for green onions and dry cured storage bulbs.",
        descNe: "हरियो प्याज र सुकाएर भण्डारण गरिने सुक्खा गानोका लागि खेती गरिने महत्वपूर्ण बाली।",
        waterEn: "Every 4–5 days (75–85% FC; stop watering 15–20 days before harvest)", waterNe: "४–५ दिनमा (७५–८५% चिस्यान; उखेल्नु १५–२० दिनअघि सिँचाइ रोक्ने)",
        rootEn: "30–40 cm (Shallow roots, frequent light irrigation)", rootNe: "३०–४० से.मी. (उथलो जरा, हल्का तर नियमित सिँचाइ)",
        tempEn: "15°C – 25°C (Warm dry weather for bulb curing)", tempNe: "१५°–२५° से. (गानो पाक्न न्यानो र सुख्खा मौसम)",
        soilEn: "Well-drained, friable loam to sandy loam.", soilNe: "पानी नजम्ने भुरभुरे दोमट माटो।",
        plantEn: "Terai: Ashoj–Kartik | Mid-Hills: Shrawan–Bhadra (or Mangsir–Poush)", plantNe: "तराई: असोज–कात्तिक | मध्यपहाड: साउन–भदौ (वा मंसिर–पुस)",
        harvestEn: "Terai: Jestha–Ashadh | Mid-Hills: Chaitra–Baisakh", harvestNe: "तराई: जेठ–असार | मध्यपहाड: चैत–बैशाख",
        seedSpacingEn: "Seed rate: 8–10 kg/ha (400–500 g/ropani) for nursery. Spacing: 15 × 10 cm.",
        seedSpacingNe: "बीउ दर: ८–१० के.जी./हेक्टर (४००–५०० ग्राम/रोपनी) ब्याडका लागि। दूरी: १५ × १० से.मी.।",
        fymHa: "20 t/ha", npkHa: "100–120 : 60 : 40 kg/ha",
        ropaniDoseEn: "FYM 1017 kg · Urea 8–11 kg · DAP 7 kg · MOP 3 kg (avoid excess N for storage bulbs)",
        ropaniDoseNe: "गोठे मल १०१७ के.जी. · युरिया ८–११ के.जी. · डीएपी ७ के.जी. · पोटास ३ के.जी.",
        diseases: [
          {
            nameEn: "Purple Blotch & Downy Mildew", nameNe: "बैजनी थोप्ला (Purple Blotch) र डाउनी मिल्ड्यू",
            partsEn: "Leaves & seed stalks", partsNe: "पात र डुकु",
            symEn: "Sunken purplish-brown lesions with yellow borders on leaves; pale violet mold in damp weather.",
            symNe: "पातमा पहेंलो घेरा भएका बैजनी–खैरा दाग देखिने; चिसोमा पात खुइलिएर ढल्ने।",
            ctrlEn: "Avoid overhead watering, rotate crops; consult AKC for Mancozeb (2.5 g/L) or Metalaxyl + mancozeb.",
            ctrlNe: "माथिबाट सिँचाइ नगर्ने, बालीचक्र अपनाउने; कृषि ज्ञान केन्द्रको सल्लाहमा म्यानकोजेब (२.५ ग्राम/लि.) छर्ने।"
          },
          {
            nameEn: "Bacterial Neck Rot (घाँटी कुहिने रोग)", nameNe: "घाँटी कुहिने रोग",
            partsEn: "Bulb neck & scales", partsNe: "गानोको घाँटी र पत्र",
            symEn: "Soft watery decay starting at bulb neck during storage.",
            symNe: "भण्डारणका बेला गानोको घाँटीबाट गिलो भएर कुहिने।",
            ctrlEn: "Avoid excess Nitrogen, stop irrigation 2–3 weeks before harvest, cure bulbs well, and store dry.",
            ctrlNe: "युरिया धेरै नहाल्ने, उखेल्नु २–३ हप्ताअघि सिँचाइ रोक्ने, राम्ररी सुकाएर सुख्खा ठाउँमा भण्डारण गर्ने।"
          }
        ],
        yieldEn: "Estimated 18 – 28 t/ha (900 – 1,400 kg/ropani).",
        yieldNe: "अनुमानित १८ – २८ टन/हेक्टर (९०० – १,४०० के.जी./रोपनी)।",
        storageEn: "Harvest when 50–70% tops fall over; cure in shade/field 10–14 days, trim tops leaving 2.5 cm neck, and hang/store airy.",
        storageNe: "५०–७०% पात ढलेपछि उखेल्ने; १०–१४ दिन सुकाएर २.५ से.मी. घाँटी छोडी पात काटी हावा खेल्ने ठाउँमा राख्ने।",
        faqs: [
          { qEn: "Why do onions bolt (send up flower stalks) early instead of forming big bulbs?", qNe: "प्याजमा ठूलो गानो नबसी छिट्टै डुकु (फूलको डाँठ) किन निस्कन्छ?", aEn: "Transplanting oversized seedlings or sudden cold snaps after warm weather. Use pencil-thick 6–7 week seedlings.", aNe: "धेरै छिप्पिएको बेर्ना रोप्दा वा न्यानोपछि एक्कासि चिसो बढ्दा डुकु निस्कन्छ। सिसाकलमजत्तिको ६–७ हप्ताको बेर्ना रोप्नुहोस्।" }
        ]
      }),

      makeCrop({
        id: "garlic", en: "Garlic", ne: "लसुन", roman: "Lasun", sci: "Allium sativum", icon: "🧄",
        category: "Roots & Tubers", seasons: ["Autumn", "Winter", "Spring"], zones: ["Terai", "Mid-Hills"],
        varieties: "Local White, Jumli Local, AgriFound White",
        descEn: "High-value aromatic bulb spice propagated from individual healthy cloves in autumn.",
        descNe: "शरद याममा स्वस्थ पोटी (केस्रा) रोपेर खेती गरिने उच्च मूल्यको मसला बाली।",
        waterEn: "Every 4–5 days (75–85% FC; stop watering 2 weeks before harvest)", waterNe: "४–५ दिनमा (७५–८५% चिस्यान; उखेल्नु २ हप्ताअघि सिँचाइ रोक्ने)",
        rootEn: "30–40 cm", rootNe: "३०–४० से.मी.",
        tempEn: "12°C – 24°C", tempNe: "१२°–२४° से.",
        soilEn: "Well-drained, fertile sandy loam to loam soil.", soilNe: "पानी नजम्ने मलिलो बलौटे दोमट माटो।",
        plantEn: "Terai: Kartik–Mangsir | Mid-Hills: Ashoj–Kartik", plantNe: "तराई: कात्तिक–मंसिर | मध्यपहाड: असोज–कात्तिक",
        harvestEn: "Terai: Chaitra | Mid-Hills: Baisakh–Jestha", harvestNe: "तराई: चैत | मध्यपहाड: बैशाख–जेठ",
        seedSpacingEn: "Clove rate: 400–500 kg/ha (20–25 kg/ropani). Spacing: 15 × 10 cm, upright 3–4 cm deep.",
        seedSpacingNe: "बीउ पोटी: ४००–५०० के.जी./हेक्टर (२०–२५ के.जी./रोपनी)। दूरी: १५ × १० से.मी., ३–४ से.मी. गहिरो।",
        fymHa: "20 t/ha", npkHa: "80–100 : 60 : 40 kg/ha",
        ropaniDoseEn: "FYM 1017 kg · Urea 6–8 kg · DAP 7 kg · MOP 3 kg",
        ropaniDoseNe: "गोठे मल १०१७ के.जी. · युरिया ६–८ के.जी. · डीएपी ७ के.जी. · पोटास ३ के.जी.",
        diseases: [
          {
            nameEn: "Purple Blotch & White Rot", nameNe: "बैजनी थोप्ला र सेतो कुहिने रोग (White Rot)",
            partsEn: "Leaves & bulb base", partsNe: "पात र गानोको फेद",
            symEn: "Purplish leaf spots; white fluffy fungal growth with tiny black sclerotia at bulb base.",
            symNe: "पातमा बैजनी थोप्ला; गानोको फेदमा सेतो भुवाजस्तो ढुसी र स–साना काला गिर्खा देखिने।",
            ctrlEn: "Plant certified disease-free cloves, avoid waterlogging, practice 3-year rotation; consult AKC for Mancozeb (2.5 g/L).",
            ctrlNe: "प्रमाणित निरोगी पोटी रोप्ने, पानी जम्न नदिने, ३ वर्षे बालीचक्र र कृषि ज्ञान केन्द्रको सल्लाहमा उपचार गर्ने।"
          }
        ],
        yieldEn: "Estimated 8 – 14 t/ha (400 – 700 kg/ropani).",
        yieldNe: "अनुमानित ८ – १४ टन/हेक्टर (४०० – ७०० के.जी./रोपनी)।",
        storageEn: "Harvest when lower leaves turn yellow-brown; cure bulbs in airy shade for 2 weeks and braid or store dry.",
        storageNe: "तल्लो पात पहेंलो–खैरो भएपछि उखेली २ हप्ता हावादार छायाँमा सुकाएर झुत्ता बनाई सुख्खा ठाउँमा राख्ने।",
        faqs: [
          { qEn: "Which garlic cloves should be selected for planting?", qNe: "रोप्नका लागि कस्तो लसुनको पोटी छान्नुपर्छ?", aEn: "Select large, healthy outer cloves from firm bulbs; discard small inner or bruised cloves.", aNe: "कसिलो गानोको बाहिरी भागका ठूला र स्वस्थ पोटी मात्र रोप्नुहोस्; भित्री साना वा कुच्चिएका पोटी नरोप्नुहोस्।" }
        ]
      }),

      makeCrop({
        id: "spinach", en: "Spinach", ne: "पालुङ्गो", roman: "Palungo", sci: "Spinacia oleracea", icon: "🥬",
        category: "Leafy Vegetables", seasons: ["Autumn", "Winter", "Spring", "Summer"], zones: ["Terai", "Mid-Hills", "High Hills"],
        varieties: "All Green, Patane Palungo, Haripure",
        descEn: "Iron-rich leafy green yielding multiple cuttings in cool Terai winters and High-Hill summers.",
        descNe: "तराईको हिउँद र उच्च पहाडको गर्मीमा पटक–पटक टिप्न सकिने आइरनयुक्त हरियो साग।",
        waterEn: "Every 2–3 days in warm weather (80–90% FC; shallow roots)", waterNe: "गर्मीमा २–३ दिनमा (८०–९०% चिस्यान; उथलो जरा)",
        rootEn: "15–30 cm", rootNe: "१५–३० से.मी.",
        tempEn: "10°C – 22°C", tempNe: "१०°–२२° से.",
        soilEn: "Fertile, well-drained loam rich in organic matter.", soilNe: "मलिलो र पानी नजम्ने दोमट माटो।",
        plantEn: "Terai: Ashoj–Poush | Mid-Hills: Bhadra–Mangsir | High Hills: Falgun–Baisakh",
        plantNe: "तराई: असोज–पुस | मध्यपहाड: भदौ–मंसिर | उच्च पहाड: फागुन–बैशाख",
        harvestEn: "Terai & Mid-Hills: Kartik–Falgun | High Hills: Baisakh–Bhadra",
        harvestNe: "तराई र मध्यपहाड: कात्तिक–फागुन | उच्च पहाड: बैशाख–भदौ",
        seedSpacingEn: "Seed rate: 25–30 kg/ha (1.25–1.5 kg/ropani). Row spacing: 20–25 cm.",
        seedSpacingNe: "बीउ दर: २५–३० के.जी./हेक्टर (१.२५–१.५ के.जी./रोपनी)। लाइन दूरी: २०–२५ से.मी.।",
        fymHa: "20 t/ha", npkHa: "80–120 : 40–80 : 40 kg/ha",
        ropaniDoseEn: "FYM 1017 kg · Urea 7–10 kg · DAP 4–9 kg · MOP 3 kg (top-dress Urea after each cutting)",
        ropaniDoseNe: "गोठे मल १०१७ के.जी. · युरिया ७–१० के.जी. · डीएपी ४–९ के.जी. · पोटास ३ के.जी. (हरेक कटाइपछि युरिया टपड्रेस)",
        diseases: [
          {
            nameEn: "Downy Mildew & White Rust", nameNe: "डाउनी मिल्ड्यू र सेतो सिन्दुरे (White Rust)",
            partsEn: "Leaves", partsNe: "पात",
            symEn: "Yellow upper spots with gray-violet mold underneath; white blister-like pustules on lower leaf surfaces.",
            symNe: "पातमा पहेंलो दाग र पातमुनि खरानी–बैजनी ढुसी वा सेता फोका देखिने।",
            ctrlEn: "Avoid overhead irrigation, remove infected leaves, rotate crops; consult AKC for Sulfur (2 g/L) or Metalaxyl + mancozeb.",
            ctrlNe: "माथिबाट सिँचाइ नगर्ने, रोगी पात टिपेर हटाउने, बालीचक्र र कृषि ज्ञान केन्द्रको सल्लाहमा उपचार गर्ने।"
          }
        ],
        yieldEn: "Estimated 10 – 16 t/ha (500 – 800 kg/ropani) across 3–4 cuttings.",
        yieldNe: "अनुमानित १० – १६ टन/हेक्टर (५०० – ८०० के.जी./रोपनी) ३–४ कटाइमा।",
        storageEn: "Cut outer leaves 3–4 cm above crown starting 30–35 DAS; harvest in cool morning.",
        storageNe: "छरेको ३०–३५ दिनपछि फेदभन्दा ३–४ से.मी. माथिबाट बिहानको चिसोमा पात काट्ने।",
        faqs: [
          { qEn: "How many times can spinach be harvested from one sowing?", qNe: "एक पटक छरेको पालुङ्गो कति पटकसम्म काट्न सकिन्छ?", aEn: "3–4 cuttings at 15–20 day intervals if watered and top-dressed with light Urea after each cut.", aNe: "हरेक कटाइपछि हल्का युरिया टपड्रेस र सिँचाइ गरेमा १५–२० दिनको फरकमा ३–४ पटकसम्म काट्न सकिन्छ।" }
        ]
      }),

      makeCrop({
        id: "mustard-greens", en: "Mustard Greens (Rayo)", ne: "रायोको साग", roman: "Rayo ko Saag", sci: "Brassica juncea var. rugosa", icon: "🥬",
        category: "Leafy Vegetables", seasons: ["Autumn", "Winter", "Spring", "Summer"], zones: ["Terai", "Mid-Hills", "High Hills"],
        varieties: "Khumal Broad Leaf, Marpha Broad Leaf, Khumal Rato Pat, Tankhuwa Rayo",
        descEn: "Nepal's most beloved broad-leaved winter green vegetable grown in kitchen gardens and commercial farms.",
        descNe: "नेपाली भान्सामा सबैभन्दा लोकप्रिय चौडा पाते हरियो साग।",
        waterEn: "Every 2–3 days in warm weather (80–90% FC)", waterNe: "गर्मीमा २–३ दिनमा (८०–९०% चिस्यान)",
        rootEn: "15–25 cm", rootNe: "१५–२५ से.मी.",
        tempEn: "10°C – 22°C", tempNe: "१०°–२२° से.",
        soilEn: "Fertile, well-drained loam soil with pH > 6.5.", soilNe: "मलिलो र पानी नजम्ने दोमट माटो (pH > ६.५)।",
        plantEn: "Terai: Ashoj–Poush | Mid-Hills: Bhadra–Poush | High Hills: Falgun–Baisakh",
        plantNe: "तराई: असोज–पुस | मध्यपहाड: भदौ–पुस | उच्च पहाड: फागुन–बैशाख",
        harvestEn: "Terai: Mangsir–Falgun | Mid-Hills: Kartik–Baisakh | High Hills: Baisakh–Bhadra",
        harvestNe: "तराई: मंसिर–फागुन | मध्यपहाड: कात्तिक–बैशाख | उच्च पहाड: बैशाख–भदौ",
        seedSpacingEn: "Seed rate: 3–4 kg/ha (150–200 g/ropani) for transplanting. Spacing: 30–45 × 30 cm.",
        seedSpacingNe: "बीउ दर: ३–४ के.जी./हेक्टर (१५०–२०० ग्राम/रोपनी) बेर्ना सार्न। दूरी: ३०–४५ × ३० से.मी.।",
        fymHa: "20 t/ha", npkHa: "80–100 : 40–60 : 40 kg/ha",
        ropaniDoseEn: "FYM 1017 kg · Urea 7–8 kg · DAP 4–7 kg · MOP 3 kg",
        ropaniDoseNe: "गोठे मल १०१७ के.जी. · युरिया ७–८ के.जी. · डीएपी ४–७ के.जी. · पोटास ३ के.जी.",
        diseases: [
          {
            nameEn: "Clubroot & Black Rot", nameNe: "गाँठे रोग (Clubroot) र कालो कुहिने रोग",
            partsEn: "Roots & leaves", partsNe: "जरा र पात",
            symEn: "Club-shaped swollen roots causing daytime wilting; V-shaped yellow lesions on leaf edges.",
            symNe: "जरामा भद्दा गाँठा परी दिउँसो पात ओइलाउने; पातको किनारा पहेंलो हुने।",
            ctrlEn: "Apply agricultural lime (5 t/ha), follow 5-year non-brassica rotation, and use certified seed.",
            ctrlNe: "कृषि चुन (५ टन/हेक्टर) हाल्ने, ५ वर्षे बालीचक्र अपनाउने र प्रमाणित बीउ लगाउने।"
          }
        ],
        yieldEn: "Estimated 15 – 25 t/ha (750 – 1,250 kg/ropani) across multiple leaf pickings.",
        yieldNe: "अनुमानित १५ – २५ टन/हेक्टर (७५० – १,२५० के.जी./रोपनी) पटक–पटक पात टिप्दा।",
        storageEn: "Pluck outer broad leaves regularly leaving the central growing bud intact.",
        storageNe: "बीचको कलिलो मुना जोगाएर बाहिरी ठूला पातहरू नियमित टिप्ने।",
        faqs: [
          { qEn: "Which Rayo variety produces the largest tender leaves?", qNe: "कुन जातको रायोको पात ठूलो र कलिलो हुन्छ?", aEn: "Marpha Broad Leaf and Khumal Broad Leaf produce large, tender leaves and stay vegetative longer without bolting.", aNe: "मार्फा चौडा पात र खुमल चौडा पात जातका रायोको पात ठूलो, कलिलो हुन्छ र ढिलो डुकु आउँछ।" }
        ]
      }),

      makeCrop({
        id: "fenugreek", en: "Fenugreek (Methi)", ne: "मेथी", roman: "Methi", sci: "Trigonella foenum-graecum", icon: "🌿",
        category: "Leafy Vegetables", seasons: ["Autumn", "Winter", "Spring", "Summer"], zones: ["Terai", "Mid-Hills", "High Hills"],
        varieties: "Kasuri, Pusa Early Bunching, Local",
        descEn: "Fast-growing aromatic leafy green and spice crop suitable for home gardens and market sales.",
        descNe: "छिटो तयार हुने सुगन्धित हरियो साग र मसला बाली।",
        waterEn: "Every 2–3 days in warm weather (80–90% FC; avoid waterlogging)", waterNe: "गर्मीमा २–३ दिनमा (८०–९०% चिस्यान; पानी जम्न नदिनुहोस्)",
        rootEn: "15–25 cm", rootNe: "१५–२५ से.मी.",
        tempEn: "12°C – 25°C", tempNe: "१२°–२५° से.",
        soilEn: "Well-drained loam to sandy loam.", soilNe: "पानी नजम्ने दोमट माटो।",
        plantEn: "Terai: Kartik–Mangsir | Mid-Hills: Bhadra–Mangsir | High Hills: Falgun–Baisakh",
        plantNe: "तराई: कात्तिक–मंसिर | मध्यपहाड: भदौ–मंसिर | उच्च पहाड: फागुन–बैशाख",
        harvestEn: "Terai: Mangsir–Falgun | Mid-Hills: Kartik–Falgun | High Hills: Baisakh–Bhadra",
        harvestNe: "तराई: मंसिर–फागुन | मध्यपहाड: कात्तिक–फागुन | उच्च पहाड: बैशाख–भदौ",
        seedSpacingEn: "Seed rate: 20–25 kg/ha (1.0–1.25 kg/ropani). Row spacing: 20 cm.",
        seedSpacingNe: "बीउ दर: २०–२५ के.जी./हेक्टर (१.०–१.२५ के.जी./रोपनी)। लाइन दूरी: २० से.मी.।",
        fymHa: "20 t/ha", npkHa: "80–100 : 40–60 : 40 kg/ha",
        ropaniDoseEn: "FYM 1017 kg · Urea 7–8 kg · DAP 4–7 kg · MOP 3 kg",
        ropaniDoseNe: "गोठे मल १०१७ के.जी. · युरिया ७–८ के.जी. · डीएपी ४–७ के.जी. · पोटास ३ के.जी.",
        diseases: [
          {
            nameEn: "Damping-Off, Fusarium Wilt & Downy Mildew", nameNe: "बेर्ना कुहिने, ओइलाउने र डाउनी मिल्ड्यू",
            partsEn: "Seedlings, roots & leaves", partsNe: "बेर्ना, जरा र पात",
            symEn: "Seedling collapse at base; yellowing/wilting; pale leaf spots.",
            symNe: "बेर्नाको फेद कुहिएर ढल्ने; बोट पहेंलिएर सुक्ने।",
            ctrlEn: "Avoid overwatering, use well-drained beds, apply Trichoderma, and rotate crops.",
            ctrlNe: "धेरै पानी नहाल्ने, पानी निकास भएको ड्याङ बनाउने, ट्राइकोडर्मा र बालीचक्र अपनाउने।"
          }
        ],
        yieldEn: "Estimated 8 – 12 t/ha (400 – 600 kg/ropani) green leaves.",
        yieldNe: "अनुमानित ८ – १२ टन/हेक्टर (४०० – ६०० के.जी./रोपनी) हरियो साग।",
        storageEn: "Cut tender shoots 25–30 days after sowing; tie in small bundles and keep cool.",
        storageNe: "छरेको २५–३० दिनमा कलिलो मुना काटी सानो मुठा बनाएर चिसो ठाउँमा राख्ने।",
        faqs: [
          { qEn: "How quickly can Methi greens be harvested?", qNe: "मेथीको साग कति दिनमा टिप्न तयार हुन्छ?", aEn: "In 25–30 days after sowing. Cutting above the base allows 2–3 harvests.", aNe: "बीउ छरेको २५–३० दिनमै तयार हुन्छ। फेदभन्दा अलि माथिबाट काट्दा २–३ पटकसम्म टिप्न सकिन्छ।" }
        ]
      }),

      makeCrop({
        id: "lettuce", en: "Lettuce", ne: "जिरीको साग (सलाद)", roman: "Jiri ko Saag / Salad", sci: "Lactuca sativa", icon: "🥗",
        category: "Leafy Vegetables", seasons: ["Autumn", "Winter", "Spring", "Summer"], zones: ["Terai", "Mid-Hills", "High Hills"],
        varieties: "Great Lakes, Green Wave, Simpson Black Seeded",
        descEn: "Crisp salad green cultivated in Terai winters, Mid-Hills autumn–spring, and year-round in High Hills.",
        descNe: "तराईको हिउँद, मध्यपहाडको शरद–वसन्त र उच्च पहाडमा वर्षभरि खेती गरिने सलाद साग।",
        waterEn: "Every 2–3 days in warm weather (80–90% FC; avoid overhead watering)", waterNe: "गर्मीमा २–३ दिनमा (८०–९०% चिस्यान; माथिबाट पानी नहाल्ने)",
        rootEn: "15–30 cm", rootNe: "१५–३० से.मी.",
        tempEn: "12°C – 20°C (Bolts quickly in hot weather)", tempNe: "१२°–२०° से. (गर्मीमा छिटो डुकु आउँछ)",
        soilEn: "Fertile, well-drained loam rich in organic matter.", soilNe: "मलिलो र पानी नजम्ने दोमट माटो।",
        plantEn: "Terai: Kartik–Poush | Mid-Hills: Bhadra–Magh | High Hills: All year",
        plantNe: "तराई: कात्तिक–पुस | मध्यपहाड: भदौ–माघ | उच्च पहाड: वर्षभरि",
        harvestEn: "Terai: Poush–Falgun | Mid-Hills: Kartik–Baisakh | High Hills: All year",
        harvestNe: "तराई: पुस–फागुन | मध्यपहाड: कात्तिक–बैशाख | उच्च पहाड: वर्षभरि",
        seedSpacingEn: "Seed rate: 400–500 g/ha (20–25 g/ropani). Spacing: 30 × 25–30 cm.",
        seedSpacingNe: "बीउ दर: ४००–५०० ग्राम/हेक्टर (२०–२५ ग्राम/रोपनी)। दूरी: ३० × २५–३० से.मी.।",
        fymHa: "20 t/ha", npkHa: "80-40-40 kg/ha",
        ropaniDoseEn: "FYM 1017 kg · Urea 7 kg · DAP 4 kg · MOP 3 kg",
        ropaniDoseNe: "गोठे मल १०१७ के.जी. · युरिया ७ के.जी. · डीएपी ४ के.जी. · पोटास ३ के.जी.",
        diseases: [
          {
            nameEn: "Bacterial Leaf Spot & Downy Mildew", nameNe: "पातको थोप्ला र डाउनी मिल्ड्यू",
            partsEn: "Outer & inner leaves", partsNe: "बाहिरी र भित्री पात",
            symEn: "Water-soaked spots turning brown/slimy; pale yellow angular patches on leaves.",
            symNe: "पातमा पानी भिजेजस्तो खैरो दाग वा पहेंलो चारकुने दाग देखिने।",
            ctrlEn: "Avoid overhead irrigation, use certified seed, Trichoderma in nursery, and crop rotation.",
            ctrlNe: "माथिबाट सिँचाइ नगर्ने, प्रमाणित बीउ, नर्सरीमा ट्राइकोडर्मा र बालीचक्र अपनाउने।"
          }
        ],
        yieldEn: "Estimated 12 – 20 t/ha (600 – 1,000 kg/ropani).",
        yieldNe: "अनुमानित १२ – २० टन/हेक्टर (६०० – १,००० के.जी./रोपनी)।",
        storageEn: "Harvest early morning before sun heats leaves; store cool and humid.",
        storageNe: "घाम चर्कनुअघि बिहानै टिपी चिसो र ओसिलो ठाउँमा राख्ने।",
        faqs: [
          { qEn: "Why does lettuce taste bitter and shoot up a tall stem?", qNe: "जिरीको साग किन तीतो हुन्छ र डाँठ पलाउँछ?", aEn: "High temperatures or dry soil cause bolting and bitterness. Grow in cool seasons and keep soil evenly moist.", aNe: "बढी गर्मी वा माटो सुक्खा हुँदा डुकु आउँछ र पात तीतो हुन्छ। चिसो मौसममा नियमित सिँचाइ गर्नुहोस्।" }
        ]
      }),

      makeCrop({
        id: "amaranth", en: "Amaranth (Latte Saag)", ne: "लट्टे साग", roman: "Latte Saag", sci: "Amaranthus tricolor", icon: "🌿",
        category: "Leafy Vegetables", seasons: ["Spring", "Summer", "Monsoon", "Autumn"], zones: ["Terai", "Mid-Hills"],
        varieties: "Local Red & Green Latte, Pusa Lal Chaulai",
        descEn: "Heat-tolerant summer leafy green thriving when winter greens like Rayo and spinach are scarce.",
        descNe: "हिउँदे सागपात नहुने गर्मी तथा वर्षा याममा सजिलै फस्टाउने पोषिलो साग।",
        waterEn: "Every 3–4 days in summer (80–90% FC)", waterNe: "गर्मीमा ३–४ दिनमा (८०–९०% चिस्यान)",
        rootEn: "15–25 cm", rootNe: "१५–२५ से.मी.",
        tempEn: "22°C – 35°C", tempNe: "२२°–३५° से.",
        soilEn: "Well-drained loam to sandy loam.", soilNe: "पानी नजम्ने दोमट माटो।",
        plantEn: "Terai: Falgun–Bhadra | Mid-Hills: Falgun–Ashadh", plantNe: "तराई: फागुन–भदौ | मध्यपहाड: फागुन–असार",
        harvestEn: "Terai: Baisakh–Kartik | Mid-Hills: Baisakh–Bhadra", harvestNe: "तराई: बैशाख–कात्तिक | मध्यपहाड: बैशाख–भदौ",
        seedSpacingEn: "Seed rate: 2–3 kg/ha (100–150 g/ropani; mix seed with fine sand for even sowing). Spacing: 25–30 × 15 cm.",
        seedSpacingNe: "बीउ दर: २–३ के.जी./हेक्टर (१००–१५० ग्राम/रोपनी; मसिनो बालुवामा मिसाएर छर्ने)। दूरी: २५–३० × १५ से.मी.।",
        fymHa: "15–20 t/ha", npkHa: "60–80 : 40 : 40 kg/ha",
        ropaniDoseEn: "FYM 763–1017 kg · Urea 5–7 kg · DAP 4 kg · MOP 3 kg",
        ropaniDoseNe: "गोठे मल ७६३–१०१७ के.जी. · युरिया ५–७ के.जी. · डीएपी ४ के.जी. · पोटास ३ के.जी.",
        diseases: [
          {
            nameEn: "Damping-Off & Downy Mildew", nameNe: "बेर्ना कुहिने रोग र डाउनी मिल्ड्यू",
            partsEn: "Seedlings & leaves", partsNe: "बेर्ना र पात",
            symEn: "Seedling stem rot in wet soil; pale spots on leaves.",
            symNe: "चिसो माटोमा बेर्नाको फेद कुहिने; पातमा पहेंलो दाग देखिने।",
            ctrlEn: "Avoid overwatering, sow on raised beds, maintain proper spacing, and use Trichoderma.",
            ctrlNe: "धेरै पानी नहाल्ने, उठेको ड्याङ बनाउने, उचित दूरी राख्ने र ट्राइकोडर्मा प्रयोग गर्ने।"
          }
        ],
        yieldEn: "Estimated 12 – 18 t/ha (600 – 900 kg/ropani).",
        yieldNe: "अनुमानित १२ – १८ टन/हेक्टर (६०० – ९०० के.जी./रोपनी)।",
        storageEn: "Begin cutting tender tops 25–30 days after sowing; harvest every 10–15 days.",
        storageNe: "छरेको २५–३० दिनपछि कलिलो मुना काट्न सुरु गर्ने र हरेक १०–१५ दिनमा टिप्ने।",
        faqs: [
          { qEn: "How do I sow tiny amaranth seeds evenly?", qNe: "लट्टे सागको मसिनो बीउ बराबर कसरी छर्ने?", aEn: "Mix 1 part seed with 4 parts dry fine sand or ash before broadcasting or line sowing.", aNe: "१ भाग बीउमा ४ भाग सुख्खा मसिनो बालुवा वा खरानी मिसाएर छर्दा बोट बराबर उम्रिन्छ।" }
        ]
      }),

      makeCrop({
        id: "taro", en: "Taro (Colocasia / Pindalu)", ne: "पिंडालु", roman: "Pindalu", sci: "Colocasia esculenta", icon: "🥔",
        category: "Roots & Tubers", seasons: ["Spring", "Summer", "Monsoon", "Autumn", "Winter"], zones: ["Terai", "Mid-Hills", "High Hills"],
        varieties: "Khujure, Hattipau, Local Seto & Kalo Pindalu",
        descEn: "Traditional monsoon tuber crop prized for corms (पिंडालु), petioles (कर्कलो), and dried leaf rolls (मस्यौरा).",
        descNe: "गानो (पिंडालु), डाँठ (कर्कलो) र मस्यौराका लागि खेती गरिने परम्परागत कन्दमूल बाली।",
        waterEn: "Every 5–7 days in dry periods (75–85% FC; avoid stagnant waterlogging)", waterNe: "सुख्खामा ५–७ दिनमा (७५–८५% चिस्यान; पानी जम्न नदिनुहोस्)",
        rootEn: "30–45 cm (Earthing up ridges important)", rootNe: "३०–४५ से.मी. (उकेरा लगाउन आवश्यक)",
        tempEn: "20°C – 32°C", tempNe: "२०°–३२° से.",
        soilEn: "Deep, moist, fertile loam soil rich in organic matter.", soilNe: "गहिरो, चिस्यानयुक्त र प्राङ्गारिक पदार्थ भएको मलिलो दोमट माटो।",
        plantEn: "All zones: Baisakh–Jestha", plantNe: "सबै क्षेत्रमा: बैशाख–जेठ",
        harvestEn: "All zones: Mangsir–Poush", harvestNe: "सबै क्षेत्रमा: मंसिर–पुस",
        seedSpacingEn: "Cormel rate: 1.0–1.5 t/ha (50–75 kg/ropani, 30–50 g cormels). Spacing: 60 × 45 cm.",
        seedSpacingNe: "बीउ गानो: १.०–१.५ टन/हेक्टर (५०–७५ के.जी./रोपनी, ३०–५० ग्रामका गानो)। दूरी: ६० × ४५ से.मी.।",
        fymHa: "20 t/ha", npkHa: "100-60-60 kg/ha",
        ropaniDoseEn: "FYM 1017 kg · Urea 8 kg · DAP 7 kg · MOP 5 kg",
        ropaniDoseNe: "गोठे मल १०१७ के.जी. · युरिया ८ के.जी. · डीएपी ७ के.जी. · पोटास ५ के.जी.",
        diseases: [
          {
            nameEn: "Taro Leaf Blight / Stem Rot (पाते डढुवा र फेद कुहिने रोग)", nameNe: "डढुवा र फेद कुहिने रोग (Phytophthora colocasiae)",
            partsEn: "Leaves, petioles & corms", partsNe: "पात, डाँठ र गानो",
            symEn: "Purplish-brown water-soaked leaf spots oozing yellow-amber droplets and collapsing petioles.",
            symNe: "पातमा बैजनी–खैरा भिजेका दाग परी पहेंलो थोपा निस्कने र डाँठ गलेर ढल्ने।",
            ctrlEn: "Use disease-free seed corms, raised beds, good drainage, crop rotation; consult AKC for Metalaxyl + mancozeb or Copper oxychloride (3 g/L).",
            ctrlNe: "निरोगी बीउ गानो, उठेको ड्याङ, पानी निकास र बालीचक्र अपनाउने; कृषि ज्ञान केन्द्रको सल्लाहमा उपचार गर्ने।"
          }
        ],
        yieldEn: "Estimated 15 – 25 t/ha (750 – 1,250 kg/ropani).",
        yieldNe: "अनुमानित १५ – २५ टन/हेक्टर (७५० – १,२५० के.जी./रोपनी)।",
        storageEn: "Dig corms in Mangsir–Poush after leaves yellow; clean soil, dry in shade 4–5 days, and store in cool dry pit or rack.",
        storageNe: "पात पहेंलिएपछि मंसिर–पुसमा खनी माटो सफा गरेर ४–५ दिन छायाँमा सुकाई चिसो सुख्खा ठाउँमा राख्ने।",
        faqs: [
          { qEn: "Does earthing up improve taro corm yield?", qNe: "पिंडालुमा उकेरा लगाउँदा उत्पादन बढ्छ?", aEn: "Yes, earthing up 30 and 60 days after sprouting encourages larger, well-covered daughter cormels.", aNe: "हो, टुसाएको ३० र ६० दिनमा माटोको उकेरा लगाउँदा गानो ठूलो र राम्रो फल्छ।" }
        ]
      }),

      makeCrop({
        id: "sweet-potato", en: "Sweet Potato", ne: "सखरखण्ड", roman: "Sakharkhanda", sci: "Ipomoea batatas", icon: "🍠",
        category: "Roots & Tubers", seasons: ["Spring", "Summer", "Monsoon", "Autumn", "Winter"], zones: ["Terai", "Mid-Hills", "High Hills"],
        varieties: "Local Red & White, Suntale (Orange-fleshed)",
        descEn: "Drought-hardy vine tuber crop propagated from stem cuttings and harvested in winter (Maghe Sankranti).",
        descNe: "लहराको डाँठ काटेर रोपिने र माघे संक्रान्ति लगायत हिउँदमा खनिने पोषिलो कन्दमूल बाली।",
        waterEn: "Every 5–7 days in dry periods (70–80% FC)", waterNe: "सुख्खामा ५–७ दिनमा (७०–८०% चिस्यान)",
        rootEn: "30–45 cm (Loose ridged soil)", rootNe: "३०–४५ से.मी. (खुकुलो ड्याङ)",
        tempEn: "20°C – 32°C", tempNe: "२०°–३२° से.",
        soilEn: "Well-drained sandy loam to loam soil.", soilNe: "पानी नजम्ने बलौटे दोमट माटो।",
        plantEn: "All zones: Baisakh–Jestha", plantNe: "सबै क्षेत्रमा: बैशाख–जेठ",
        harvestEn: "All zones: Mangsir–Poush", harvestNe: "सबै क्षेत्रमा: मंसिर–पुस",
        seedSpacingEn: "Vine cuttings: 30–40 cm apical cuttings (3–4 nodes). Spacing: 60 × 30 cm on ridges.",
        seedSpacingNe: "लहराको डाँठ: ३०–४० से.मी. लामा ३–४ आँख्ला भएका टुप्पा। दूरी: ६० × ३० से.मी. ड्याङमा।",
        fymHa: "15–20 t/ha", npkHa: "80–100 : 40–60 : 40 kg/ha",
        ropaniDoseEn: "FYM 763–1017 kg · Urea 7–8 kg · DAP 4–7 kg · MOP 3 kg",
        ropaniDoseNe: "गोठे मल ७६३–१०१७ के.जी. · युरिया ७–८ के.जी. · डीएपी ४–७ के.जी. · पोटास ३ के.जी.",
        diseases: [
          {
            nameEn: "Fusarium Wilt, Purple Blotch & Storage Rot", nameNe: "ओइलाउने रोग, बैजनी थोप्ला र भण्डारण सडन",
            partsEn: "Vines, leaves & storage roots", partsNe: "लहरा, पात र गानो",
            symEn: "Yellowing vines; leaf spots; dry or soft rot in stored roots.",
            symNe: "लहरा पहेंलिने; पातमा थोप्ला; भण्डारणमा गानो कुहिने।",
            ctrlEn: "Use healthy apical vine cuttings, 3-yr rotation, Trichoderma, and cure roots 1–2 weeks at 25–30°C (85–90% RH) before clean storage.",
            ctrlNe: "स्वस्थ लहराको टुप्पा रोप्ने, ३ वर्षे बालीचक्र, ट्राइकोडर्मा र भण्डारणअघि १–२ हप्ता न्यानो हावादार ठाउँमा सुकाउने।"
          }
        ],
        yieldEn: "Estimated 15 – 25 t/ha (750 – 1,250 kg/ropani).",
        yieldNe: "अनुमानित १५ – २५ टन/हेक्टर (७५० – १,२५० के.जी./रोपनी)।",
        storageEn: "Dig carefully without bruising; cure for 7–14 days in warm shade so skin toughens, then store dry.",
        storageNe: "चोट नलाग्ने गरी खन्ने; बोक्रा कसिलो बनाउन ७–१४ दिन न्यानो छायाँमा सुकाएर सुख्खा ठाउँमा भण्डारण गर्ने।",
        faqs: [
          { qEn: "Should sweet potato vines be lifted during the monsoon?", qNe: "वर्षायाममा सखरखण्डको लहरा पल्टाउनु पर्छ?", aEn: "Yes, gently lift trailing vines once or twice in monsoon so nodes don't root everywhere and divert energy from main tubers.", aNe: "हो, वर्षामा १–२ पटक लहरा हल्का पल्टाइदिँदा आँख्लाबाट जरा नगाडी मुख्य गानो ठूलो फल्छ।" }
        ]
      }),

      makeCrop({
        id: "yam", en: "Yam (Tarul)", ne: "तरुल", roman: "Tarul", sci: "Dioscorea alata / Dioscorea spp.", icon: "🥔",
        category: "Roots & Tubers", seasons: ["Spring", "Summer", "Monsoon", "Autumn", "Winter"], zones: ["Terai", "Mid-Hills"],
        varieties: "Ghar Tarul, Patale Tarul, Simal Tarul, Hattipau Tarul",
        descEn: "Deep-rooting climbing tuber crop culturally essential in Nepal, especially during Maghe Sankranti.",
        descNe: "नेपाली संस्कृतिमा विशेषगरी माघे संक्रान्तिमा महत्वपूर्ण मानिने गहिरो जरा जाने लहरे कन्दमूल बाली।",
        waterEn: "Every 5–7 days in dry periods (70–80% FC; avoid waterlogging)", waterNe: "सुख्खामा ५–७ दिनमा (७०–८०% चिस्यान; पानी जम्न नदिनुहोस्)",
        rootEn: "30–45+ cm (Deep pits filled with loose soil & compost)", rootNe: "३०–४५+ से.मी. (गहिरो खाल्डोमा खुकुलो माटो र मल)",
        tempEn: "22°C – 32°C", tempNe: "२२°–३२° से.",
        soilEn: "Deep, loose, fertile loam soil.", soilNe: "गहिरो, खुकुलो र मलिलो दोमट माटो।",
        plantEn: "All zones: Baisakh–Jestha", plantNe: "सबै क्षेत्रमा: बैशाख–जेठ",
        harvestEn: "All zones: Mangsir–Poush", harvestNe: "सबै क्षेत्रमा: मंसिर–पुस",
        seedSpacingEn: "Tuber setts: 150–250 g healthy tuber pieces. Spacing: 100 × 75–100 cm with strong stakes.",
        seedSpacingNe: "बीउ टुक्रा: १५०–२५० ग्रामका स्वस्थ तरुलका टुक्रा। दूरी: १०० × ७५–१०० से.मी. बलियो थाँक्रासहित।",
        fymHa: "15–20 t/ha", npkHa: "80–100 : 40–60 : 40 kg/ha",
        ropaniDoseEn: "FYM 763–1017 kg · Urea 7–8 kg · DAP 4–7 kg · MOP 3 kg",
        ropaniDoseNe: "गोठे मल ७६३–१०१७ के.जी. · युरिया ७–८ के.जी. · डीएपी ४–७ के.जी. · पोटास ३ के.जी.",
        diseases: [
          {
            nameEn: "Yam Mosaic Virus, Stem Rot & Storage Rot", nameNe: "तरुलको मोज्याक भाइरस, डाँठ र भण्डारण सडन",
            partsEn: "Leaves, vines & tubers", partsNe: "पात, लहरा र गानो",
            symEn: "Mottled/distorted leaves spread by aphids; stem/tuber rot in waterlogged or bruised tubers.",
            symNe: "लाहीबाट पात छिर्बिरे हुने; पानी जम्दा वा चोट लाग्दा डाँठ र गानो कुहिने।",
            ctrlEn: "Use certified healthy planting setts, control aphids, rogue infected vines, and plant on raised beds/mounds.",
            ctrlNe: "स्वस्थ बीउ टुक्रा रोप्ने, लाही नियन्त्रण गर्ने, रोगी लहरा हटाउने र उठेको ड्याङ/ढिस्कोमा रोप्ने।"
          }
        ],
        yieldEn: "Estimated 15 – 25 t/ha (750 – 1,250 kg/ropani).",
        yieldNe: "अनुमानित १५ – २५ टन/हेक्टर (७५० – १,२५० के.जी./रोपनी)।",
        storageEn: "Dig carefully in Mangsir–Poush after vines dry; cure wounds with wood ash and store in cool dry place.",
        storageNe: "लहरा सुकेपछि मंसिर–पुसमा नकाटिने गरी खनी काटिएको भागमा खरानी दलेर सुख्खा ठाउँमा राख्ने।",
        faqs: [
          { qEn: "Does yam require staking to produce large tubers?", qNe: "ठूलो तरुल फलाउन थाँक्रा दिनु जरूरी छ?", aEn: "Yes, giving 2.5–3 m bamboo poles or tree support boosts leaf sunlight exposure and tuber size significantly.", aNe: "हो, २.५–३ मिटर अग्लो बाँस वा रुखको थाँक्रा दिँदा पातले राम्ररी घाम पाउँछ र तरुल धेरै ठूलो फल्छ।" }
        ]
      })
    ];

    /**
     * Separate Sandbox View Switcher ('directory' vs 'detail')
     */
    function switchPageView(viewName) {
      state.currentPage = viewName;
      const dirSection = document.getElementById('directory-view');
      const detSection = document.getElementById('detail-view');
      const btnDir = document.getElementById('page-btn-directory');
      const btnDet = document.getElementById('page-btn-detail');

      if (viewName === 'directory') {
        dirSection.classList.remove('hidden');
        detSection.classList.add('hidden');
        btnDir.classList.add('bg-white', 'text-agri-dark', 'shadow-sm');
        btnDir.classList.remove('text-white/90');
        btnDet.classList.remove('bg-white', 'text-agri-dark', 'shadow-sm');
        btnDet.classList.add('text-white/90');
        renderDirectory();
      } else {
        dirSection.classList.add('hidden');
        detSection.classList.remove('hidden');
        btnDet.classList.add('bg-white', 'text-agri-dark', 'shadow-sm');
        btnDet.classList.remove('text-white/90');
        btnDir.classList.remove('bg-white', 'text-agri-dark', 'shadow-sm');
        btnDir.classList.add('text-white/90');
        if (!state.activeCropId) state.activeCropId = CROPS_DATA[0].id;
        renderCropDetail(state.activeCropId);
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    function openCropDetail(cropId) {
      state.activeCropId = cropId;
      state.activeTab = 'overview';
      switchPageView('detail');
    }

    function setLangMode(mode) {
      state.langMode = mode;
      document.querySelectorAll('.lang-btn').forEach(btn => {
        btn.classList.remove('bg-agri-gold', 'text-agri-dark', 'shadow-sm');
        btn.classList.add('text-white/90');
      });
      const activeBtn = document.getElementById(`lang-${mode}`);
      if (activeBtn) {
        activeBtn.classList.remove('text-white/90');
        activeBtn.classList.add('bg-agri-gold', 'text-agri-dark', 'shadow-sm');
      }
      updateStaticUIText();
      populateDetailJumpDropdown();
      if (state.currentPage === 'directory') {
        renderDirectory();
      } else {
        renderCropDetail(state.activeCropId);
      }
    }

    function updateStaticUIText() {
      const t = {
        both: {
          heroTitle: "Nepal Crop Directory & Cultivation Guide",
          heroSub: "नेपालका ३४ प्रमुख अन्न, तरकारी, सागपात, कन्दमूल, दलहन तथा तेलहन बालीहरूको व्यावहारिक खेती निर्देशिका।",
          lblSearch: "Search Crop / बाली खोज्नुहोस् (English, नेपाली, Variety)",
          lblCat: "Crop Category / बाली समूह",
          lblSea: "Growing Season / मौसम",
          btnClear: "Clear Filters / हटाउनुहोस्",
          btnBack: "Back to Directory / पछाडि जानुहोस्"
        },
        en: {
          heroTitle: "Nepal Crop Directory & Cultivation Guide",
          heroSub: "Practical cultivation, irrigation, fertilizer, and disease management guides for 34 crops across Nepal.",
          lblSearch: "Search Crop (English, Nepali, or Variety)",
          lblCat: "Crop Category",
          lblSea: "Growing Season",
          btnClear: "Clear Filters",
          btnBack: "Back to Directory"
        },
        ne: {
          heroTitle: "नेपाल बाली निर्देशिका तथा खेती मार्गदर्शिका",
          heroSub: "नेपालका ३४ प्रमुख अन्न, तरकारी, सागपात, कन्दमूल, दलहन तथा तेलहन बालीहरूको व्यावहारिक खेती जानकारी।",
          lblSearch: "बाली खोज्नुहोस् (नेपाली, English वा जात)",
          lblCat: "बाली समूह छान्नुहोस्",
          lblSea: "खेती मौसम छान्नुहोस्",
          btnClear: "फिल्टर हटाउनुहोस्",
          btnBack: "बाली निर्देशिकामा फर्कनुहोस्"
        }
      }[state.langMode];

      document.getElementById('hero-title').textContent = t.heroTitle;
      document.getElementById('hero-subtitle').textContent = t.heroSub;
      document.getElementById('lbl-search').textContent = t.lblSearch;
      document.getElementById('lbl-category').textContent = t.lblCat;
      document.getElementById('lbl-season').textContent = t.lblSea;
      document.getElementById('btn-clear-filters').textContent = t.btnClear;
      document.getElementById('btn-back-dir').textContent = t.btnBack;
    }

    function populateDetailJumpDropdown() {
      const sel = document.getElementById('detail-crop-jump');
      if (!sel) return;
      sel.innerHTML = CROPS_DATA.map(c => {
        const label = state.langMode === 'ne' ? c.ne : state.langMode === 'en' ? c.en : `${c.en} (${c.ne})`;
        return `<option value="${c.id}" ${c.id === state.activeCropId ? 'selected' : ''}>${label}</option>`;
      }).join('');
    }

    function getFilteredCrops() {
      const q = state.searchQuery.trim().toLowerCase();
      return CROPS_DATA.filter(crop => {
        if (state.selectedCategory && crop.category !== state.selectedCategory) return false;
        if (state.selectedSeason && !crop.seasons.includes(state.selectedSeason)) return false;
        if (q) {
          const hay = `${crop.en} ${crop.ne} ${crop.roman} ${crop.sci} ${crop.varieties} ${crop.category}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      });
    }

    function renderDirectory() {
      const matches = getFilteredCrops();
      const grid = document.getElementById('crops-grid');
      const noResults = document.getElementById('no-results-box');
      const pills = document.getElementById('active-filter-pills');

      const summaryEl = document.getElementById('results-summary-text');
      if (state.langMode === 'en') {
        summaryEl.innerHTML = `Showing <span class="text-agri-primary text-base">${matches.length}</span> of ${CROPS_DATA.length} crops`;
      } else if (state.langMode === 'ne') {
        summaryEl.innerHTML = `कुल ${CROPS_DATA.length} मध्ये <span class="text-agri-primary text-base">${matches.length}</span> बालीहरू देखाइएको छ`;
      } else {
        summaryEl.innerHTML = `Showing <span class="text-agri-primary text-base">${matches.length}</span> of ${CROPS_DATA.length} crops <span class="text-gray-500 font-medium">(${matches.length} बालीहरू उपलब्ध)</span>`;
      }

      const activePills = [];
      if (state.searchQuery.trim()) {
        activePills.push(`<span class="text-xs bg-agri-light text-agri-dark font-semibold px-2.5 py-1 rounded-full">Search: "${state.searchQuery.trim()}"</span>`);
      }
      if (state.selectedCategory) {
        const cm = CATEGORY_META[state.selectedCategory];
        activePills.push(`<span class="text-xs bg-agri-light text-agri-dark font-semibold px-2.5 py-1 rounded-full">${bi(cm.en, cm.ne, { inline: true, neClass: '' })}</span>`);
      }
      if (state.selectedSeason) {
        const sm = SEASON_META[state.selectedSeason];
        activePills.push(`<span class="text-xs bg-amber-100 text-amber-900 font-semibold px-2.5 py-1 rounded-full">${bi(sm.en, sm.ne, { inline: true, neClass: '' })}</span>`);
      }
      pills.innerHTML = activePills.join('');

      if (matches.length === 0) {
        grid.innerHTML = '';
        noResults.classList.remove('hidden');
        return;
      }
      noResults.classList.add('hidden');

      grid.innerHTML = matches.map(crop => {
        const cat = CATEGORY_META[crop.category];
        const titleHtml = state.langMode === 'en'
          ? `<h3 class="text-lg font-bold text-agri-dark leading-snug">${crop.en}</h3>`
          : state.langMode === 'ne'
            ? `<h3 class="text-lg font-bold text-agri-dark leading-snug">${crop.ne}</h3>`
            : `<h3 class="text-lg font-bold text-agri-dark leading-snug">${crop.en} <span class="text-agri-primary font-bold">(${crop.ne})</span></h3>`;

        const descHtml = state.langMode === 'en'
          ? `<p class="text-xs text-gray-700 line-clamp-2">${crop.descEn}</p>`
          : state.langMode === 'ne'
            ? `<p class="text-xs text-gray-700 line-clamp-2">${crop.descNe}</p>`
            : `<p class="text-xs text-gray-800 line-clamp-2">${crop.descEn}</p><p class="text-xs text-agri-primary line-clamp-2 mt-1">${crop.descNe}</p>`;

        const seasonBadges = crop.seasons.map(s => {
          const sm = SEASON_META[s];
          const label = state.langMode === 'ne' ? sm.ne : state.langMode === 'en' ? sm.en : `${sm.en}/${sm.ne}`;
          return `<span class="text-[11px] font-medium bg-amber-50/95 text-amber-900 border border-amber-200 px-2 py-0.5 rounded-md">${label}</span>`;
        }).join('');

        const zoneText = crop.zones.map(z => {
          const zm = ZONE_META[z];
          return state.langMode === 'ne' ? zm.ne : zm.en;
        }).join(' • ');

        const btnLabel = state.langMode === 'ne'
          ? 'खेती निर्देशिका हेर्नुहोस् →'
          : state.langMode === 'en'
            ? 'View Cultivation Guide →'
            : 'View Guide / निर्देशिका हेर्नुहोस् →';

        const photoUrl = CROP_PHOTO_URLS[crop.id] || '';
        const organicFallback = buildOrganicCropSvg(crop);
        const cardBgStyle = photoUrl
          ? `background-image: url('${photoUrl}'), url('${organicFallback}');`
          : `background-image: url('${organicFallback}');`;

        return `
          <article class="crop-card rounded-2xl border border-gray-200 bg-white shadow-sm hover:shadow-lg hover:border-agri-medium flex flex-col overflow-hidden group">
            <!-- Clear crop picture -->
            <div class="crop-card-img h-48 flex flex-col justify-between p-3" style="${cardBgStyle}" role="img" aria-label="${crop.en}">
              <div class="flex items-center gap-2">
                <span class="w-9 h-9 rounded-xl bg-black/30 backdrop-blur-md border border-white/30 flex items-center justify-center text-xl shadow-sm">${crop.icon}</span>
                <span class="inline-block text-[11px] font-semibold text-white bg-black/35 backdrop-blur-md border border-white/25 px-2.5 py-0.5 rounded-md">
                  ${state.langMode === 'ne' ? cat.ne : state.langMode === 'en' ? cat.en : `${cat.en} • ${cat.ne}`}
                </span>
              </div>
              <div class="text-[11px] text-white italic drop-shadow">${crop.sci}</div>
            </div>

              <!-- Card body -->
              <div class="p-4 flex-grow flex flex-col justify-between space-y-3">
                <div class="space-y-2">
                  ${titleHtml}
                  <div class="text-[11px] font-semibold text-agri-dark bg-agri-light/85 px-2.5 py-1 rounded-lg inline-block border border-agri-medium/20">
                    📍 ${zoneText}
                  </div>
                  <div class="pt-0.5">${descHtml}</div>
                </div>

                <div class="space-y-3 pt-2 border-t border-gray-300/60">
                  <div class="flex flex-wrap gap-1">${seasonBadges}</div>
                  <button
                    onclick="openCropDetail('${crop.id}')"
                    class="w-full py-2.5 px-3 rounded-xl bg-agri-dark group-hover:bg-agri-primary text-white font-semibold text-xs sm:text-sm transition shadow-sm"
                  >
                    ${btnLabel}
                  </button>
                </div>
              </div>
          </article>
        `;
      }).join('');
    }

    function switchDetailTab(tabKey) {
      state.activeTab = tabKey;
      renderCropDetail(state.activeCropId);
    }

    function renderCropDetail(cropId) {
      const crop = CROPS_DATA.find(c => c.id === cropId) || CROPS_DATA[0];
      state.activeCropId = crop.id;
      populateDetailJumpDropdown();

      const cat = CATEGORY_META[crop.category];
      document.getElementById('breadcrumb-crop-name').textContent = `${crop.en} (${crop.ne})`;

      const tabs = [
        { key: 'overview', en: '1. Overview', ne: '१. विवरण' },
        { key: 'soil', en: '2. Soil & Climate', ne: '२. माटो र हावापानी' },
        { key: 'planting', en: '3. Planting & Spacing', ne: '३. रोपाइँ र दूरी' },
        { key: 'irrigation', en: '4. Irrigation & Fertilizer', ne: '४. सिँचाइ र मलखाद' },
        { key: 'diseases', en: '5. Diseases & IPM', ne: '५. रोग र रोकथाम' },
        { key: 'stages', en: '6. Growth Stages', ne: '६. वृद्धि चरण' },
        { key: 'harvest', en: '7. Harvest & FAQs', ne: '७. भित्र्याउने र प्रश्नोत्तर' }
      ];

      const tabsHtml = tabs.map(t => {
        const label = state.langMode === 'en' ? t.en : state.langMode === 'ne' ? t.ne : `${t.en} / ${t.ne}`;
        const activeCls = state.activeTab === t.key ? 'tab-active shadow-sm' : 'bg-white text-gray-700 hover:bg-agri-pale border-gray-200';
        return `
          <button
            onclick="switchDetailTab('${t.key}')"
            class="px-3.5 py-2 rounded-xl border text-xs sm:text-sm font-semibold whitespace-nowrap transition ${activeCls}"
          >${label}</button>
        `;
      }).join('');

      let panelHtml = '';

      if (state.activeTab === 'overview') {
        panelHtml = `
          <div class="grid grid-cols-1 lg:grid-cols-3 gap-5">
            <div class="lg:col-span-2 bg-white rounded-2xl p-5 sm:p-6 border border-gray-200 shadow-sm space-y-4">
              <h3 class="text-base sm:text-lg font-bold text-agri-dark border-b border-gray-100 pb-2">
                ${bi('Crop Summary & Regional Calendar', 'बालीको संक्षिप्त परिचय र क्षेत्रीय तालिका', { inline: true })}
              </h3>
              <div class="text-sm leading-relaxed">${bi(crop.descEn, crop.descNe)}</div>
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                <div class="bg-agri-pale rounded-xl p-4 border border-agri-light">
                  <div class="text-xs font-bold uppercase text-agri-dark mb-1">${bi('Planting Windows (नेपाली पात्रो)', 'रोप्ने / छर्ने समय', { inline: true })}</div>
                  <div class="text-xs sm:text-sm">${bi(crop.plantEn, crop.plantNe)}</div>
                </div>
                <div class="bg-amber-50 rounded-xl p-4 border border-amber-200">
                  <div class="text-xs font-bold uppercase text-amber-900 mb-1">${bi('Harvesting Windows', 'बाली टिप्ने / भित्र्याउने समय', { inline: true })}</div>
                  <div class="text-xs sm:text-sm">${bi(crop.harvestEn, crop.harvestNe)}</div>
                </div>
              </div>
            </div>
            <div class="bg-white rounded-2xl p-5 sm:p-6 border border-gray-200 shadow-sm space-y-3">
              <h3 class="text-base font-bold text-agri-dark border-b border-gray-100 pb-2">
                ${bi('Recommended Varieties', 'सिफारिस गरिएका प्रमुख जातहरू', { inline: true })}
              </h3>
              <p class="text-sm font-semibold text-agri-primary bg-agri-pale p-3.5 rounded-xl border border-agri-light">
                ${crop.varieties}
              </p>
              <p class="text-xs text-gray-600">
                ${bi('Verify seed availability and altitude suitability with your nearest Agriculture Knowledge Centre (AKC).', 'आफ्नो क्षेत्रको उचाइ सुहाउँदो बीउका लागि नजिकको कृषि ज्ञान केन्द्रमा बुझ्नुहोस्।')}
              </p>
            </div>
          </div>
        `;
      } else if (state.activeTab === 'soil') {
        panelHtml = `
          <div class="bg-white rounded-2xl p-5 sm:p-6 border border-gray-200 shadow-sm grid grid-cols-1 md:grid-cols-2 gap-5">
            <div class="p-4 rounded-xl bg-agri-pale border border-agri-light space-y-1.5">
              <div class="text-xs font-bold uppercase text-agri-dark">${bi('Suitable Soil & Drainage', 'उपयुक्त माटो र पानी निकास', { inline: true })}</div>
              <div class="text-sm">${bi(crop.soilEn, crop.soilNe)}</div>
              <p class="text-xs text-gray-600 pt-1">${bi('Avoid waterlogging (पानी जम्न नदिनुहोस्); use raised beds in heavy monsoon soils.', 'खेतमा पानी जम्न नदिनुहोस्; वर्षामा उठेको ड्याङ बनाउनुहोस्।')}</p>
            </div>
            <div class="p-4 rounded-xl bg-gray-50 border border-gray-200 space-y-1.5">
              <div class="text-xs font-bold uppercase text-agri-dark">${bi('Temperature & Soil pH', 'तापक्रम र माटोको अम्लीयपन (pH)', { inline: true })}</div>
              <div class="text-sm">${bi(`Optimal Temp: ${crop.tempEn}`, `उपयुक्त तापक्रम: ${crop.tempNe}`)}</div>
              <div class="text-sm font-semibold text-agri-primary pt-1">Soil pH: ${crop.phEn}</div>
            </div>
          </div>
        `;
      } else if (state.activeTab === 'planting') {
        panelHtml = `
          <div class="bg-white rounded-2xl p-5 sm:p-6 border border-gray-200 shadow-sm space-y-4">
            <h3 class="text-base sm:text-lg font-bold text-agri-dark border-b border-gray-100 pb-2">
              ${bi('Planting Schedule, Seed Rate & Spacing', 'रोप्ने समय, बीउ दर र बोटको दूरी', { inline: true })}
            </h3>
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div class="p-4 rounded-xl bg-agri-pale border border-agri-light space-y-2">
                <div class="text-xs font-bold uppercase text-agri-dark">${bi('Regional Planting Calendar', 'क्षेत्र अनुसार रोप्ने/छर्ने समय', { inline: true })}</div>
                <div class="text-sm">${bi(crop.plantEn, crop.plantNe)}</div>
              </div>
              <div class="p-4 rounded-xl bg-gray-50 border border-gray-200 space-y-2">
                <div class="text-xs font-bold uppercase text-agri-dark">${bi('Seed Rate & Spacing', 'बीउ दर र बोटको दूरी', { inline: true })}</div>
                <div class="text-sm">${bi(crop.seedSpacingEn, crop.seedSpacingNe)}</div>
              </div>
            </div>
          </div>
        `;
      } else if (state.activeTab === 'irrigation') {
        panelHtml = `
          <div class="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <div class="bg-white rounded-2xl p-5 sm:p-6 border border-gray-200 shadow-sm space-y-3">
              <h3 class="text-base sm:text-lg font-bold text-agri-dark border-b border-gray-100 pb-2">
                💧 ${bi('Irrigation Guidance', 'सिँचाइ व्यवस्थापन', { inline: true })}
              </h3>
              <div class="p-3.5 rounded-xl bg-sky-50 border border-sky-200 text-sm">
                <div class="text-xs font-bold uppercase text-sky-900 mb-1">${bi('Crop Water Schedule & Root Depth', 'सिँचाइ तालिका र जराको गहिराइ', { inline: true })}</div>
                ${bi(`${crop.waterEn} (Root depth: ${crop.rootEn})`, `${crop.waterNe} (जराको गहिराइ: ${crop.rootNe})`)}
              </div>
              <ul class="text-xs sm:text-sm space-y-2 text-gray-700 list-disc pl-5">
                <li>${bi('Water in the morning or evening; furrow or drip irrigation keeps leaves dry and lowers disease.', 'बिहान वा साँझ सिँचाइ गर्नुहोस्; कुलेसो वा थोपा सिँचाइले पात सुख्खा राखी रोग घटाउँछ।')}</li>
                <li>${bi('Check soil by hand: if soil from root depth will not hold a ball, water it. Avoid waterlogging (पानी जम्न नदिनुहोस्).', 'जराको गहिराइको माटो हातले मुठी पार्दा डल्लो नपरे सिँचाइ गर्नुहोस्। पानी जम्न नदिनुहोस्।')}</li>
                <li>${bi('Never let the crop dry out at germination, transplanting, flowering, and fruit or tuber enlargement.', 'बीउ उम्रने, बेर्ना सार्ने, फूल फुल्ने र फल वा कन्द बढ्ने बेला सुक्न नदिनुहोस्।')}</li>
              </ul>
            </div>

            <div class="bg-white rounded-2xl p-5 sm:p-6 border border-gray-200 shadow-sm space-y-3">
              <h3 class="text-base sm:text-lg font-bold text-agri-dark border-b border-gray-100 pb-2">
                🌱 ${bi('Fertilizer & Nutrient Guide', 'मलखाद व्यवस्थापन', { inline: true })}
              </h3>
              <div class="grid grid-cols-2 gap-3">
                <div class="p-3 rounded-xl bg-agri-pale border border-agri-light">
                  <div class="text-[11px] font-bold uppercase text-agri-dark">Per Hectare (प्रति हेक्टर)</div>
                  <div class="text-xs sm:text-sm font-bold text-agri-primary mt-0.5">FYM: ${crop.fymHa}</div>
                  <div class="text-xs font-semibold text-gray-800">N-P-K: ${crop.npkHa}</div>
                </div>
                <div class="p-3 rounded-xl bg-amber-50 border border-amber-200">
                  <div class="text-[11px] font-bold uppercase text-amber-900">Land Conversion</div>
                  <div class="text-xs font-bold text-gray-900 mt-0.5">1 रोपनी ≈ 509 m²</div>
                  <div class="text-[11px] text-gray-700">1 कट्ठा ≈ 339 m² (⅔ ropani)</div>
                </div>
              </div>
              <div class="p-3.5 rounded-xl bg-gray-50 border border-gray-200 text-xs sm:text-sm">
                <div class="text-xs font-bold uppercase text-agri-dark mb-1">${bi('Per Ropani Commercial Dose (प्रति रोपनी मात्रा)', 'प्रति रोपनी मल मात्रा', { inline: true })}</div>
                ${bi(crop.ropaniDoseEn, crop.ropaniDoseNe)}
              </div>
              <p class="text-xs text-gray-700 leading-relaxed">
                ${bi('Mix well-rotted FYM 2–3 weeks before planting. Apply all DAP, all Potash (MOP), and half the Urea at planting; top-dress remaining Urea in two splits (~30 and 50–60 days after planting, earlier for short crops) and water afterwards.', 'रोप्नु २–३ हप्ताअघि पाकेको गोठे मल मिलाउनुहोस्। रोप्ने बेला पूरा डीएपी, पूरा पोटास र आधा युरिया हाल्नुहोस्; बाँकी युरिया ३० र ५०–६० दिनमा (छोटो बालीमा छिटो) दुई भागमा टपड्रेस गरी सिँचाइ गर्नुहोस्।')}
              </p>
            </div>
          </div>
        `;
      } else if (state.activeTab === 'diseases') {
        const diseaseCards = crop.diseases.map(d => `
          <div class="bg-white rounded-2xl p-5 border border-gray-200 shadow-sm space-y-3">
            <div class="flex flex-wrap items-center justify-between gap-2 border-b border-gray-100 pb-2.5">
              <h4 class="text-base font-bold text-red-900">${bi(d.nameEn, d.nameNe, { inline: true, neClass: 'text-red-700' })}</h4>
              <span class="text-xs font-semibold bg-red-50 text-red-800 border border-red-200 px-2.5 py-0.5 rounded-full">
                ${bi(`Affected: ${d.partsEn}`, `प्रभावित भाग: ${d.partsNe}`, { inline: true, neClass: '' })}
              </span>
            </div>
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs sm:text-sm">
              <div class="bg-gray-50 p-3.5 rounded-xl border border-gray-200">
                <div class="text-xs font-bold uppercase text-gray-700 mb-1">${bi('Visible Symptoms', 'देखिने लक्षणहरू', { inline: true })}</div>
                ${bi(d.symEn, d.symNe)}
              </div>
              <div class="bg-agri-pale p-3.5 rounded-xl border border-agri-light">
                <div class="text-xs font-bold uppercase text-agri-dark mb-1">${bi('Prevention & IPM Control', 'रोकथाम तथा व्यवस्थापन', { inline: true })}</div>
                ${bi(d.ctrlEn, d.ctrlNe)}
              </div>
            </div>
          </div>
        `).join('');

        panelHtml = `
          <div class="space-y-4">
            <div class="bg-amber-50 border border-amber-300 rounded-2xl p-4 text-xs sm:text-sm text-amber-950">
              <strong>⚠️ Safety &amp; AKC Verification (सावधानी):</strong>
              ${bi('Disease treatments and doses come from reference agricultural guides and should be verified locally. Before spraying, confirm with your local Agriculture Knowledge Centre (कृषि ज्ञान केन्द्र) or a licensed agrovet, follow the product label, wear gloves and a mask, and observe the waiting period before harvest.', 'रोग उपचार र विषादी मात्रा प्रयोग गर्नुअघि स्थानीय कृषि ज्ञान केन्द्र (AKC) वा इजाजतप्राप्त एग्रोभेटमा यकिन गर्नुहोस्, लेबल पालना गर्नुहोस्, पन्जा र मास्क लगाउनुहोस् तथा टिप्नुअघिको प्रतीक्षा अवधि पालना गर्नुहोस्।')}
            </div>
            ${diseaseCards}
          </div>
        `;
      } else if (state.activeTab === 'stages') {
        panelHtml = `
          <div class="bg-white rounded-2xl p-5 sm:p-6 border border-gray-200 shadow-sm">
            <h3 class="text-base sm:text-lg font-bold text-agri-dark mb-5">
              ${bi('Stage-Wise Cultivation Timeline', 'चरणबद्ध खेती तालिका', { inline: true })}
            </h3>
            <div class="relative timeline-track space-y-5">
              ${crop.stages.map((st, idx) => `
                <div class="relative pl-10">
                  <div class="absolute left-0 top-0.5 w-8 h-8 rounded-full bg-agri-dark text-white font-bold text-xs flex items-center justify-center shadow-sm">
                    ${idx + 1}
                  </div>
                  <div class="bg-agri-pale/70 rounded-xl p-4 border border-agri-light">
                    <h4 class="font-bold text-sm sm:text-base text-agri-dark mb-1">${bi(st.tEn, st.tNe, { inline: true })}</h4>
                    <div class="text-xs sm:text-sm">${bi(st.dEn, st.dNe)}</div>
                  </div>
                </div>
              `).join('')}
            </div>
          </div>
        `;
      } else if (state.activeTab === 'harvest') {
        panelHtml = `
          <div class="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <div class="bg-white rounded-2xl p-5 sm:p-6 border border-gray-200 shadow-sm space-y-3">
              <h3 class="text-base sm:text-lg font-bold text-agri-dark border-b border-gray-100 pb-2">
                🧺 ${bi('Harvesting, Storage & Yield Estimate', 'बाली भित्र्याउने, भण्डारण र अनुमानित उत्पादन', { inline: true })}
              </h3>
              <div class="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-xs sm:text-sm">
                <div class="text-xs font-bold uppercase text-amber-900 mb-1">${bi('Harvest Period', 'टिप्ने / भित्र्याउने समय', { inline: true })}</div>
                ${bi(crop.harvestEn, crop.harvestNe)}
              </div>
              <div class="p-3.5 rounded-xl bg-agri-pale border border-agri-light text-xs sm:text-sm">
                <div class="text-xs font-bold uppercase text-agri-dark mb-1">${bi('Post-Harvest & Storage', 'भण्डारण तथा व्यवस्थापन', { inline: true })}</div>
                ${bi(crop.storageEn, crop.storageNe)}
              </div>
              <div class="p-3.5 rounded-xl bg-gray-50 border border-gray-200 text-xs sm:text-sm">
                <div class="text-xs font-bold uppercase text-gray-700 mb-1">${bi('Estimated Yield (अनुमानित उत्पादन)', 'अनुमानित उत्पादन', { inline: true })}</div>
                ${bi(crop.yieldEn, crop.yieldNe)}
              </div>
            </div>

            <div class="bg-white rounded-2xl p-5 sm:p-6 border border-gray-200 shadow-sm space-y-3">
              <h3 class="text-base sm:text-lg font-bold text-agri-dark border-b border-gray-100 pb-2">
                ❓ ${bi('Farmer Frequently Asked Questions', 'किसानका सामान्य जिज्ञासाहरू', { inline: true })}
              </h3>
              <div class="space-y-3">
                ${crop.faqs.map(f => `
                  <div class="p-4 rounded-xl bg-gray-50 border border-gray-200 space-y-1.5">
                    <div class="font-bold text-xs sm:text-sm text-agri-dark">${bi(`Q: ${f.qEn}`, `प्र: ${f.qNe}`)}</div>
                    <div class="text-xs sm:text-sm text-gray-700 pt-1 border-t border-gray-200/70">${bi(`A: ${f.aEn}`, `उ: ${f.aNe}`)}</div>
                  </div>
                `).join('')}
              </div>
            </div>
          </div>
        `;
      }

      // Related crops in the same category
      const relatedCrops = CROPS_DATA.filter(c => c.category === crop.category && c.id !== crop.id).slice(0, 4);
      const relatedHtml = relatedCrops.length ? `
        <div class="bg-white rounded-2xl p-5 sm:p-6 border border-gray-200 shadow-sm space-y-4">
          <h3 class="text-base font-bold text-agri-dark">
            ${bi(`Related ${cat.en} Crops`, `सम्बन्धित ${cat.ne} बालीहरू`, { inline: true })}
          </h3>
          <div class="grid grid-cols-2 sm:grid-cols-4 gap-3">
            ${relatedCrops.map(rc => `
              <button
                onclick="openCropDetail('${rc.id}')"
                class="p-3 rounded-xl border border-gray-200 hover:border-agri-primary bg-agri-pale/40 hover:bg-agri-pale text-left transition flex items-center gap-2.5"
              >
                <span class="text-2xl">${rc.icon}</span>
                <div class="min-w-0">
                  <div class="text-xs sm:text-sm font-bold text-agri-dark truncate">${state.langMode === 'ne' ? rc.ne : rc.en}</div>
                  <div class="text-[11px] text-agri-primary truncate">${state.langMode === 'ne' ? rc.en : rc.ne}</div>
                </div>
              </button>
            `).join('')}
          </div>
        </div>
      ` : '';

      const detailPhotoUrl = CROP_PHOTO_URLS[crop.id] || '';
      const detailOrganicSvg = buildOrganicCropSvg(crop);
      const heroBgStyle = detailPhotoUrl
        ? `background-image: url('${detailPhotoUrl}'), url('${detailOrganicSvg}');`
        : `background-image: url('${detailOrganicSvg}');`;

      document.getElementById('detail-content').innerHTML = `
        <!-- Crop Hero Card with Full Organic Crop Background -->
        <div class="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
          <div style="${heroBgStyle}" class="crop-hero-organic text-white">
            <div class="crop-hero-overlay p-5 sm:p-7 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div class="flex items-center gap-4">
                <div class="w-16 h-16 rounded-2xl bg-white/15 backdrop-blur-md border border-white/25 flex items-center justify-center text-4xl shadow-inner shrink-0">
                  ${crop.icon}
                </div>
                <div>
                  <div class="flex flex-wrap items-center gap-2 mb-1">
                    <span class="text-xs font-bold uppercase bg-white/20 px-2.5 py-0.5 rounded-md">
                      ${state.langMode === 'ne' ? cat.ne : state.langMode === 'en' ? cat.en : `${cat.en} • ${cat.ne}`}
                    </span>
                    <span class="text-xs italic text-white/90">${crop.sci}</span>
                  </div>
                  <h1 class="text-2xl sm:text-3xl font-bold tracking-tight">
                    ${state.langMode === 'ne' ? crop.ne : state.langMode === 'en' ? crop.en : `${crop.en} — ${crop.ne}`}
                  </h1>
                </div>
              </div>
              <div class="flex flex-wrap gap-1.5">
                ${crop.zones.map(z => {
                  const zm = ZONE_META[z];
                  return `<span class="text-xs font-semibold bg-black/25 border border-white/25 px-3 py-1 rounded-full">📍 ${state.langMode === 'ne' ? zm.ne : state.langMode === 'en' ? zm.en : `${zm.en}/${zm.ne}`}</span>`;
                }).join('')}
              </div>
            </div>
          </div>

          <!-- Quick Characteristic Badges -->
          <div class="grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-gray-200 bg-agri-pale/40 text-xs sm:text-sm">
            <div class="p-3.5 sm:px-5">
              <span class="block text-[11px] font-bold uppercase text-gray-500">💧 Water / सिँचाइ</span>
              <span class="font-semibold text-agri-dark">${state.langMode === 'ne' ? crop.waterNe : crop.waterEn}</span>
            </div>
            <div class="p-3.5 sm:px-5">
              <span class="block text-[11px] font-bold uppercase text-gray-500">🌱 Root Zone / जरा गहिराइ</span>
              <span class="font-semibold text-agri-dark">${state.langMode === 'ne' ? crop.rootNe : crop.rootEn}</span>
            </div>
            <div class="p-3.5 sm:px-5">
              <span class="block text-[11px] font-bold uppercase text-gray-500">🧪 Optimal pH &amp; Temp</span>
              <span class="font-semibold text-agri-dark">pH ${crop.phEn} • ${state.langMode === 'ne' ? crop.tempNe : crop.tempEn}</span>
            </div>
          </div>
        </div>

        <!-- 7-Tab Navigation Bar -->
        <div class="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1" role="tablist">
          ${tabsHtml}
        </div>

        <!-- Active Tab Panel -->
        <div>${panelHtml}</div>

        <!-- Related Crops -->
        ${relatedHtml}
      `;
    }

    /**
     * Event Handlers
     */
    const searchInput = document.getElementById('search-input');
    const clearSearchBtn = document.getElementById('clear-search-btn');

    searchInput.addEventListener('input', (e) => {
      state.searchQuery = e.target.value;
      clearSearchBtn.classList.toggle('hidden', !state.searchQuery);
      renderDirectory();
    });

    function clearSearchInput() {
      state.searchQuery = '';
      searchInput.value = '';
      clearSearchBtn.classList.add('hidden');
      renderDirectory();
    }

    function quickSearch(term) {
      state.searchQuery = term;
      searchInput.value = term;
      clearSearchBtn.classList.remove('hidden');
      renderDirectory();
    }

    function handleFilterChange() {
      state.selectedCategory = document.getElementById('category-select').value;
      state.selectedSeason = document.getElementById('season-select').value;
      renderDirectory();
    }

    function resetAllFilters() {
      state.searchQuery = '';
      state.selectedCategory = '';
      state.selectedSeason = '';
      searchInput.value = '';
      clearSearchBtn.classList.add('hidden');
      document.getElementById('category-select').value = '';
      document.getElementById('season-select').value = '';
      renderDirectory();
    }

    window.addEventListener('DOMContentLoaded', () => {
      updateStaticUIText();
      populateDetailJumpDropdown();
      renderDirectory();

      // Links from other pages: crops.html?id=rice or crops.html?q=rice
      const params = new URLSearchParams(location.search);
      if (params.get('q')) quickSearch(params.get('q'));
      if (CROPS_DATA.some(c => c.id === params.get('id'))) openCropDetail(params.get('id'));
      loadCropPhotos();
    });
