/* HealthBridge AI - Health History body map (Dashboard, premium + rotatable)
   - Builds the "Health History" section into <section id="bodyMapRoot"></section>
   - Reads: healthBridgeHistory (medical records) + healthBridgeAssessments (AI assessments)
   - The body rotates in 3D: drag it, or use the < > buttons (front view / back view)
   - Include on index.html:  <script src="bodymap.js"></script>  (after activity.js) */

(function () {
    "use strict";

    var root = document.getElementById("bodyMapRoot");
    if (!root) return;

    /* ------------------------------------------------------------------ */
    /* Body regions. A keyword starting with "=" must match a whole word.  */
    /* ------------------------------------------------------------------ */
    var REGIONS = [
        {
            id: "head", face: "front", name: "Brain & Head", tile: "Head",
            kw: ["headache", "migraine", "=head", "dizz", "vertigo", "brain", "stroke", "seizure", "faint",
                 "memory", "মাথা", "মাইগ্রেন"],
            pts: [[150, 58]]
        },
        {
            id: "lungs", face: "front", name: "Lungs & Breathing", tile: "Lungs",
            kw: ["cough", "breath", "asthma", "lung", "pneumonia", "cold", "=flu", "influenza", "throat",
                 "tuberculosis", "bronch", "wheez", "chest", "কাশি", "শ্বাস", "সর্দি", "হাঁপানি", "ফুসফুস"],
            pts: [[122, 178]]
        },
        {
            id: "heart", face: "front", name: "Heart & Circulation", tile: "Heart",
            kw: ["heart", "chest pain", "blood pressure", "hypertension", "palpitation", "cholesterol",
                 "cardiac", "angina", "বুক", "হার্ট", "রক্তচাপ"],
            pts: [[166, 192]]
        },
        {
            id: "digestive", face: "front", name: "Stomach & Digestion", tile: "Stomach",
            kw: ["stomach", "abdom", "diarrh", "vomit", "nausea", "gastric", "ulcer", "liver", "jaundice",
                 "typhoid", "constipation", "digest", "appendic", "পেট", "বমি", "ডায়রিয়া", "গ্যাস্ট্রিক", "লিভার"],
            pts: [[142, 244]]
        },
        {
            id: "joints", face: "front", name: "Muscles & Joints", tile: "Joints",
            kw: ["joint", "knee", "arthritis", "muscle", "bone", "fracture", "sprain", "leg pain",
                 "জয়েন্ট", "হাঁটু", "হাড়", "গিঁট"],
            pts: [[126, 398], [174, 398]]
        },
        {
            id: "back", face: "back", name: "Back & Spine", tile: "Back",
            kw: ["back pain", "backache", "spine", "spinal", "slip disc", "posture", "neck pain", "lower back",
                 "কোমর", "পিঠ", "মেরুদণ্ড"],
            pts: [[150, 196]]
        },
        {
            id: "kidneys", face: "back", name: "Kidneys & Urinary", tile: "Kidney",
            kw: ["kidney", "urine", "urinary", "bladder", "dialysis", "প্রস্রাব", "কিডনি"],
            pts: [[120, 242], [180, 242]]
        }
    ];

    var COLORS = { ok: "#34d399", warn: "#ffc247", none: "#8fa89d" };
    var GLOWS = { ok: "bmGlowOk", warn: "bmGlowWarn", none: "bmGlowNone" };

    /* ------------------------------------------------------------------ */
    /* Helpers                                                             */
    /* ------------------------------------------------------------------ */
    function el(tag, cls, text) {
        var node = document.createElement(tag);
        if (cls) node.className = cls;
        if (text != null) node.textContent = text;
        return node;
    }

    function readList(key) {
        try {
            var list = JSON.parse(localStorage.getItem(key) || "[]");
            return Array.isArray(list) ? list : [];
        } catch (e) { return []; }
    }

    function fmtDate(value) {
        var d = new Date(value);
        if (isNaN(d.getTime())) return "—";
        return d.toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" });
    }

    function stamp(value) {
        var t = new Date(value).getTime();
        return isNaN(t) ? 0 : t;
    }

    function matches(text, word) {
        if (word.charAt(0) === "=") {
            return new RegExp("\\b" + word.slice(1) + "\\b").test(text);
        }
        return text.indexOf(word) !== -1;
    }

    /* ------------------------------------------------------------------ */
    /* Data                                                                */
    /* ------------------------------------------------------------------ */
    function collect() {
        var items = [];

        readList("healthBridgeHistory").forEach(function (r) {
            items.push({
                kind: "record",
                label: r.condition || "Health record",
                date: r.date,
                pain: null,
                text: [r.condition, r.symptoms, r.medicines, r.notes].join(" ").toLowerCase()
            });
        });

        readList("healthBridgeAssessments").forEach(function (a) {
            var top = (a.results && a.results[0] && a.results[0].name && a.results[0].name.en) || "";
            var names = (a.results || []).map(function (x) {
                return x && x.name ? (x.name.en || "") + " " + (x.name.bn || "") : "";
            }).join(" ");

            items.push({
                kind: "assessment",
                label: top ? "AI: " + top : "AI assessment",
                date: a.date,
                pain: typeof a.pain_level === "number" ? a.pain_level : null,
                text: ((a.symptoms || "") + " " + names).toLowerCase()
            });
        });

        items.sort(function (x, y) { return stamp(y.date) - stamp(x.date); });

        var map = {};
        REGIONS.forEach(function (region) {
            var matched = items.filter(function (item) {
                return region.kw.some(function (word) { return matches(item.text, word); });
            });

            var lastPainItem = matched.filter(function (i) { return i.pain != null; })[0];

            map[region.id] = {
                items: matched,
                records: matched.filter(function (i) { return i.kind === "record"; }).length,
                assessments: matched.filter(function (i) { return i.kind === "assessment"; }).length,
                lastPain: lastPainItem ? lastPainItem.pain : null,
                last: matched[0] ? matched[0].date : null
            };
        });

        return { map: map, total: items.length };
    }

    function statusOf(info) {
        if (!info || info.items.length === 0) return "none";
        if (info.lastPain != null && info.lastPain >= 7) return "warn";
        return "ok";
    }

    /* ------------------------------------------------------------------ */
    /* Icons                                                               */
    /* ------------------------------------------------------------------ */
    var ICONS = {
        head:
            '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M24 10C16 8 9 14 11 22c-3 4 0 11 6 12 2 4 12 4 14 0 6-1 9-8 6-12 2-8-5-14-13-12Z" fill="#ff8fa0"/>' +
            '<path d="M24 12v22" stroke="#e8506a" stroke-width="2" stroke-linecap="round"/></svg>',
        lungs:
            '<svg viewBox="0 0 48 48" aria-hidden="true"><rect x="23" y="6" width="2" height="14" rx="1" fill="#e8506a"/>' +
            '<path d="M22 14C14 14 8 26 8 36c0 4 4 5 7 3 5-3 7-9 7-15Z" fill="#ff8a98"/>' +
            '<path d="M26 14c8 0 14 12 14 22 0 4-4 5-7 3-5-3-7-9-7-15Z" fill="#ff8a98"/></svg>',
        heart:
            '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M24 40C8 28 8 14 18 12c4-1 6 2 6 4 0-2 2-5 6-4 10 2 10 16-6 28Z" fill="#ff6f83"/>' +
            '<path d="M20 9c0-3 2-5 4-5s3 1 3 3" stroke="#e8506a" stroke-width="3" fill="none" stroke-linecap="round"/></svg>',
        digestive:
            '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M16 10c8-2 16 2 16 10 0 6-6 8-10 8-6 0-8-4-8-10Z" fill="#f2566f"/>' +
            '<path d="M9 35c7-4 19 4 30-1" stroke="#ff8a98" stroke-width="5" fill="none" stroke-linecap="round"/></svg>',
        joints:
            '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M16 32 32 16" stroke="#ff8a98" stroke-width="7" stroke-linecap="round"/>' +
            '<circle cx="13" cy="31" r="4.6" fill="#ff8a98"/><circle cx="17" cy="36" r="4.6" fill="#ff8a98"/>' +
            '<circle cx="31" cy="12" r="4.6" fill="#ff8a98"/><circle cx="36" cy="17" r="4.6" fill="#ff8a98"/></svg>',
        back:
            '<svg viewBox="0 0 48 48" aria-hidden="true"><g fill="#ff8a98">' +
            '<rect x="17" y="5" width="14" height="6" rx="3"/><rect x="16" y="13" width="16" height="6" rx="3"/>' +
            '<rect x="15" y="21" width="18" height="6" rx="3"/><rect x="16" y="29" width="16" height="6" rx="3"/>' +
            '<rect x="17" y="37" width="14" height="6" rx="3"/></g></svg>',
        kidneys:
            '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M18 8C10 8 7 22 11 33c3 7 11 6 11-2 0-5-4-6-3-10 1-4 4-13-1-13Z" fill="#ff6f83"/>' +
            '<path d="M30 8c8 0 11 14 7 25-3 7-11 6-11-2 0-5 4-6 3-10-1-4-4-13 1-13Z" fill="#ff8a98"/></svg>'
    };

    /* ------------------------------------------------------------------ */
    /* Styles (injected, style.css stays untouched)                        */
    /* ------------------------------------------------------------------ */
    var css = [
        ".content-card.bm-card{position:relative;overflow:hidden;margin:0 0 22px;padding:22px;color:#fff;" +
            "border:1px solid rgba(255,255,255,.08);border-radius:22px;" +
            "background:radial-gradient(520px 260px at 10% 0%,rgba(52,211,153,.24),transparent 62%)," +
            "radial-gradient(460px 260px at 100% 100%,rgba(255,194,71,.10),transparent 62%)," +
            "linear-gradient(135deg,#06332a 0%,#0b5e46 52%,#07382c 100%);" +
            "box-shadow:0 20px 44px rgba(6,51,42,.30)}",

        ".bm-layout{display:grid;grid-template-columns:250px minmax(0,1fr);gap:22px;align-items:stretch}",

        /* stage + 3D rotation */
        ".bm-stage{position:relative;height:340px;border-radius:20px;border:1px solid rgba(255,255,255,.12);" +
            "background-color:rgba(0,0,0,.16);background-image:radial-gradient(rgba(255,255,255,.10) 1px,transparent 1px);" +
            "background-size:16px 16px;perspective:900px;-webkit-perspective:900px;touch-action:pan-y;" +
            "user-select:none;-webkit-user-select:none;cursor:grab}",
        ".bm-stage.bm-drag{cursor:grabbing}",
        ".bm-stage::before{content:'';position:absolute;inset:0;border-radius:20px;pointer-events:none;" +
            "background:radial-gradient(circle at 50% 46%,rgba(125,255,198,.30),transparent 62%)}",
        ".bm-rot{position:absolute;inset:0;transform-style:preserve-3d;-webkit-transform-style:preserve-3d;" +
            "transition:transform .65s cubic-bezier(.2,.8,.2,1)}",
        ".bm-rot.bm-dragging{transition:none}",
        ".bm-face{position:absolute;inset:0;backface-visibility:hidden;-webkit-backface-visibility:hidden}",
        ".bm-face.bm-back{transform:rotateY(180deg)}",
        ".bm-face svg{display:block;width:100%;height:100%;overflow:visible}",

        ".bm-chip{position:absolute;top:10px;left:10px;z-index:4;padding:4px 10px;border-radius:20px;" +
            "background:rgba(255,255,255,.12);border:1px solid rgba(255,255,255,.18);color:#d6f5e8;" +
            "font-size:10.5px;font-weight:700;letter-spacing:.4px;pointer-events:none}",
        ".bm-hint{position:absolute;top:10px;right:10px;z-index:4;display:flex;align-items:center;gap:5px;" +
            "color:#a9d6c3;font-size:10.5px;pointer-events:none}",
        ".bm-hint svg{width:14px;height:14px}",

        ".bm-turn{position:absolute;left:50%;bottom:30px;width:190px;height:40px;margin-left:-95px;z-index:3;" +
            "border:1.5px dashed rgba(255,255,255,.5);border-radius:50%;pointer-events:none}",
        ".bm-btns{position:absolute;left:50%;bottom:6px;z-index:5;display:flex;gap:6px;transform:translateX(-50%)}",
        ".bm-btn{width:34px;height:34px;padding:0;margin:0;border:1px solid rgba(255,255,255,.35);border-radius:11px;" +
            "background:rgba(6,40,31,.78);color:#fff;display:flex;align-items:center;justify-content:center;" +
            "cursor:pointer;transform:none;opacity:1;transition:background .2s,border-color .2s}",
        ".bm-btn:hover{background:rgba(52,211,153,.4);border-color:#7dffc6;transform:none;opacity:1}",
        ".bm-btn svg{width:16px;height:16px}",

        /* markers */
        ".bm-pt{cursor:pointer;outline:none}",
        ".bm-pt .bm-sq{transition:transform .2s;transform-box:fill-box;transform-origin:center}",
        ".bm-pt:hover .bm-sq,.bm-pt:focus-visible .bm-sq{transform:scale(1.15)}",
        ".bm-pt .bm-ring{fill:none;stroke-width:2.2;opacity:0;transform-box:fill-box;transform-origin:center}",
        ".bm-pt.bm-on .bm-ring{opacity:1;animation:bm-pulse 1.8s ease-out infinite}",
        "@keyframes bm-pulse{0%{transform:scale(.8);opacity:.95}100%{transform:scale(1.9);opacity:0}}",

        /* right side */
        ".bm-right{display:flex;flex-direction:column;min-width:0}",
        ".bm-top{display:flex;justify-content:space-between;align-items:flex-start;gap:12px;margin-bottom:12px}",
        ".bm-top h2{margin:0;color:#fff;font-size:21px;font-weight:800;letter-spacing:-.4px}",
        ".bm-top p{margin:3px 0 0;color:#a9d6c3;font-size:12.5px}",
        ".bm-link{color:#7dffc6;font-size:12.5px;font-weight:700;text-decoration:none;white-space:nowrap;padding-top:4px}",
        ".bm-link:hover{color:#b6ffe0;text-decoration:underline}",

        ".bm-info{padding:14px 16px;border-radius:18px;background:rgba(255,255,255,.07);" +
            "border:1px solid rgba(255,255,255,.14);-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px)}",
        ".bm-info-top{display:flex;align-items:center;gap:14px}",
        ".bm-info-ico{width:52px;height:52px;border-radius:16px;background:rgba(255,255,255,.10);" +
            "border:1px solid rgba(255,255,255,.14);display:flex;align-items:center;justify-content:center;flex-shrink:0}",
        ".bm-info-ico svg{width:33px;height:33px}",
        ".bm-info-title{margin:0;font-size:12px;color:#b4dccb}",
        ".bm-info-value{margin:1px 0 0;font-size:22px;font-weight:800;color:#fff;letter-spacing:-.4px;line-height:1.2}",
        ".bm-date{margin-left:auto;padding:5px 10px;border-radius:20px;background:rgba(255,255,255,.09);" +
            "color:#cdeee0;font-size:11px;white-space:nowrap}",
        ".bm-stats{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin-top:12px}",
        ".bm-stat{padding:8px 11px;border-radius:12px;background:rgba(0,0,0,.16);border:1px solid rgba(255,255,255,.08)}",
        ".bm-stat b{display:block;font-size:17px;font-weight:800;color:#fff}",
        ".bm-stat span{font-size:10.5px;color:#a9d6c3}",
        ".bm-empty{margin:12px 0 0;font-size:12px;line-height:1.65;color:#a9d6c3}",
        ".bm-actions{display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin-top:12px}",
        ".bm-more{display:inline-flex;align-items:center;gap:5px;padding:8px 12px;margin:0;border:1px solid rgba(255,255,255,.18);" +
            "border-radius:10px;background:rgba(255,255,255,.08);color:#d6f5e8;font-size:12px;font-weight:700;" +
            "cursor:pointer;transform:none;opacity:1}",
        ".bm-more:hover{background:rgba(255,255,255,.16);transform:none;opacity:1;color:#fff}",
        ".bm-more svg{width:14px;height:14px;transition:transform .2s}",
        ".bm-more.bm-open svg{transform:rotate(180deg)}",
        ".bm-actions a{padding:8px 13px;border-radius:10px;font-size:12px;font-weight:700;text-decoration:none}",
        ".bm-actions a.p{background:#34d399;color:#04291f}",
        ".bm-actions a.p:hover{background:#6ae8b8}",
        ".bm-actions a.s{background:rgba(255,255,255,.10);color:#e6f6ee;border:1px solid rgba(255,255,255,.16)}",
        ".bm-actions a.s:hover{background:rgba(255,255,255,.18)}",
        ".bm-list{display:none;margin:10px 0 0;padding:0;list-style:none;max-height:128px;overflow-y:auto}",
        ".bm-list.bm-open{display:block}",
        ".bm-list li{display:flex;align-items:center;gap:9px;padding:8px 0;border-top:1px solid rgba(255,255,255,.09);font-size:12.5px;color:#e6f6ee}",
        ".bm-badge{flex-shrink:0;padding:2px 8px;border-radius:20px;font-size:10px;font-weight:800}",
        ".bm-badge.rec{background:rgba(52,211,153,.2);color:#7dffc6}",
        ".bm-badge.ai{background:rgba(125,160,255,.22);color:#b9ccff}",
        ".bm-list .bm-lbl{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}",
        ".bm-list .bm-dt{flex-shrink:0;font-size:11px;color:#9ccbb8}",

        ".bm-sub{margin:14px 0 8px;font-size:11px;font-weight:800;letter-spacing:1.2px;text-transform:uppercase;color:#9fd0bb}",
        ".bm-tiles{display:grid;grid-template-columns:repeat(auto-fit,minmax(72px,1fr));gap:8px}",
        ".bm-tile{position:relative;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;" +
            "min-height:68px;padding:8px 4px;margin:0;border:1px solid rgba(255,255,255,.13);border-radius:14px;" +
            "background:rgba(255,255,255,.07);color:#e6f6ee;font-size:11px;font-weight:700;text-decoration:none;" +
            "cursor:pointer;transform:none;opacity:1;transition:background .2s,border-color .2s,box-shadow .2s}",
        ".bm-tile:hover{background:rgba(255,255,255,.14);transform:none;opacity:1;color:#fff}",
        ".bm-tile.bm-on{border-color:#34d399;background:rgba(52,211,153,.16);box-shadow:0 0 0 3px rgba(52,211,153,.14)}",
        ".bm-tile svg{width:28px;height:28px}",
        ".bm-count{position:absolute;top:5px;right:6px;min-width:19px;padding:1px 6px;border-radius:20px;" +
            "background:#34d399;color:#04291f;font-size:10px;font-weight:800;text-align:center}",
        ".bm-count.zero{background:rgba(255,255,255,.16);color:#cdeee0}",
        ".bm-all-num{font-size:22px;font-weight:800;color:#fff;letter-spacing:-.4px;line-height:1.1}",

        ".bm-legend{display:flex;flex-wrap:wrap;gap:6px 16px;margin-top:10px;font-size:11px;color:#a9d6c3}",
        ".bm-legend span{display:inline-flex;align-items:center;gap:6px}",
        ".bm-legend i{width:10px;height:10px;border-radius:3px;display:inline-block}",

        "@media (max-width:900px){.bm-layout{grid-template-columns:1fr}" +
            ".bm-stage{width:100%;max-width:300px;margin:0 auto}}",
        "@media (max-width:520px){.content-card.bm-card{padding:16px}.bm-info-value{font-size:19px}" +
            ".bm-date{display:none}}",
        "@media (prefers-reduced-motion:reduce){.bm-pt.bm-on .bm-ring{animation:none}.bm-rot{transition:none}}"
    ].join("\n");

    var styleTag = document.createElement("style");
    styleTag.id = "bm-style";
    styleTag.textContent = css;
    document.head.appendChild(styleTag);

    /* ------------------------------------------------------------------ */
    /* Body drawing (original flat illustration, two faces)                */
    /* ------------------------------------------------------------------ */
    var VIEWBOX = "26 10 248 504";

    function skin() {
        return (
            '<g fill="url(#bmSkin)" stroke="url(#bmSkin)" stroke-linecap="round" stroke-linejoin="round">' +
                '<circle cx="150" cy="62" r="38" stroke="none"/>' +
                '<rect x="138" y="94" width="24" height="30" rx="8" stroke="none"/>' +
                '<rect x="98" y="116" width="104" height="176" rx="38" stroke="none"/>' +
                '<path d="M92 140 L58 250" fill="none" stroke-width="22"/>' +
                '<path d="M208 140 L242 250" fill="none" stroke-width="22"/>' +
                '<circle cx="54" cy="262" r="12" stroke="none"/><circle cx="246" cy="262" r="12" stroke="none"/>' +
                '<path d="M128 286 L124 480" fill="none" stroke-width="32"/>' +
                '<path d="M172 286 L176 480" fill="none" stroke-width="32"/>' +
                '<ellipse cx="124" cy="494" rx="20" ry="11" stroke="none"/>' +
                '<ellipse cx="176" cy="494" rx="20" ry="11" stroke="none"/>' +
            '</g>'
        );
    }

    var DEFS =
        '<defs>' +
        '<linearGradient id="bmSkin" gradientUnits="userSpaceOnUse" x1="0" y1="20" x2="0" y2="510">' +
            '<stop offset="0" stop-color="#37a284"/><stop offset="1" stop-color="#1c705a"/></linearGradient>' +
        '<radialGradient id="bmGlowOk"><stop offset="0" stop-color="#34d399" stop-opacity=".6"/><stop offset="1" stop-color="#34d399" stop-opacity="0"/></radialGradient>' +
        '<radialGradient id="bmGlowWarn"><stop offset="0" stop-color="#ffc247" stop-opacity=".65"/><stop offset="1" stop-color="#ffc247" stop-opacity="0"/></radialGradient>' +
        '<radialGradient id="bmGlowNone"><stop offset="0" stop-color="#9db5aa" stop-opacity=".35"/><stop offset="1" stop-color="#9db5aa" stop-opacity="0"/></radialGradient>' +
        '</defs>';

    function frontSvg() {
        return (
            '<svg viewBox="' + VIEWBOX + '" preserveAspectRatio="xMidYMid meet" aria-label="Body, front view">' +
            DEFS + skin() +
            /* brain */
            '<path d="M150 40 C132 36 122 52 130 64 C124 72 132 82 142 80 C146 86 154 86 158 80 C168 82 176 72 170 64 C178 52 168 36 150 40 Z" ' +
                'fill="#9ff5d3" fill-opacity=".34" stroke="#c9ffe9" stroke-opacity=".55" stroke-width="1"/>' +
            '<path d="M150 42 V82" stroke="#c9ffe9" stroke-opacity=".5" stroke-width="1.2" fill="none"/>' +
            /* lungs + trachea */
            '<g fill="#9ff5d3" fill-opacity=".30" stroke="#c9ffe9" stroke-opacity=".5" stroke-width="1">' +
                '<rect x="147" y="124" width="6" height="30" rx="3"/>' +
                '<path d="M139 148 Q112 150 108 196 Q108 222 127 222 Q141 219 141 190 Z"/>' +
                '<path d="M161 148 Q188 150 192 196 Q192 222 173 222 Q159 219 159 190 Z"/>' +
            '</g>' +
            /* heart, stomach, intestine, knees */
            '<path d="M166 212 C142 196 144 174 158 176 C162 177 166 180 166 183 C166 180 170 177 174 176 C188 174 190 196 166 212 Z" ' +
                'fill="#ff7a8e" fill-opacity=".78" stroke="#ffd0d8" stroke-opacity=".6" stroke-width="1"/>' +
            '<path d="M128 228 Q152 222 164 240 Q170 260 148 262 Q129 262 125 247 Q123 234 128 228 Z" ' +
                'fill="#ffb48a" fill-opacity=".5" stroke="#ffe0cc" stroke-opacity=".55" stroke-width="1"/>' +
            '<path d="M122 272 C136 264 150 282 164 272 C170 268 176 270 180 274" fill="none" stroke="#9ff5d3" stroke-opacity=".45" stroke-width="7" stroke-linecap="round"/>' +
            '<g fill="#9ff5d3" fill-opacity=".26" stroke="#c9ffe9" stroke-opacity=".5" stroke-width="1"><circle cx="126" cy="398" r="13"/><circle cx="174" cy="398" r="13"/></g>' +
            '<g id="bmPtsFront"></g>' +
            '</svg>'
        );
    }

    function backSvg() {
        var spine = "";
        for (var i = 0; i < 12; i++) {
            var w = 12 + Math.min(i, 8) * 0.9;
            spine += '<rect x="' + (150 - w / 2) + '" y="' + (106 + i * 16) + '" width="' + w + '" height="9" rx="4.5"/>';
        }

        return (
            '<svg viewBox="' + VIEWBOX + '" preserveAspectRatio="xMidYMid meet" aria-label="Body, back view">' +
            skin() +
            /* hair hint for the back of the head */
            '<path d="M114 58 Q118 22 150 22 Q182 22 186 58 Q172 38 150 38 Q128 38 114 58 Z" fill="#17614c"/>' +
            /* shoulder blades */
            '<g fill="#9ff5d3" fill-opacity=".24" stroke="#c9ffe9" stroke-opacity=".45" stroke-width="1">' +
                '<path d="M118 134 Q104 150 112 176 Q128 184 138 168 Q140 146 118 134 Z"/>' +
                '<path d="M182 134 Q196 150 188 176 Q172 184 162 168 Q160 146 182 134 Z"/>' +
            '</g>' +
            /* spine */
            '<g fill="#c9ffe9" fill-opacity=".46">' + spine + '</g>' +
            /* kidneys */
            '<g fill="#ff8d9d" fill-opacity=".7" stroke="#ffd0d8" stroke-opacity=".6" stroke-width="1">' +
                '<ellipse cx="121" cy="242" rx="11" ry="17" transform="rotate(-12 121 242)"/>' +
                '<ellipse cx="179" cy="242" rx="11" ry="17" transform="rotate(12 179 242)"/>' +
            '</g>' +
            /* pelvis */
            '<path d="M112 290 Q150 314 188 290 L186 272 Q150 290 114 272 Z" fill="#9ff5d3" fill-opacity=".22" stroke="#c9ffe9" stroke-opacity=".4" stroke-width="1"/>' +
            '<g id="bmPtsBack"></g>' +
            '</svg>'
        );
    }

    var CHEV_L = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 5 8 12 15 19"/></svg>';
    var CHEV_R = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 5 16 12 9 19"/></svg>';
    var ROTATE_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a9 9 0 1 1-3-6.7"/><polyline points="21 3 21 9 15 9"/></svg>';

    /* ------------------------------------------------------------------ */
    /* Layout                                                              */
    /* ------------------------------------------------------------------ */
    var state = { selected: null, data: null, listOpen: false, angle: 0 };

    root.className = "content-card bm-card";
    root.innerHTML =
        '<div class="bm-layout">' +
            '<div class="bm-stage" id="bmStage">' +
                '<span class="bm-chip" id="bmChip">FRONT VIEW</span>' +
                '<span class="bm-hint">' + ROTATE_ICON + 'Drag to rotate</span>' +
                '<div class="bm-rot" id="bmRot">' +
                    '<div class="bm-face">' + frontSvg() + '</div>' +
                    '<div class="bm-face bm-back">' + backSvg() + '</div>' +
                '</div>' +
                '<div class="bm-turn"></div>' +
                '<div class="bm-btns">' +
                    '<button type="button" class="bm-btn" id="bmPrev" aria-label="Rotate left">' + CHEV_L + '</button>' +
                    '<button type="button" class="bm-btn" id="bmNext" aria-label="Rotate right">' + CHEV_R + '</button>' +
                '</div>' +
            '</div>' +
            '<div class="bm-right">' +
                '<div class="bm-top"><div><h2>Health History</h2>' +
                    '<p>Rotate the body and tap an area to see your related records.</p></div>' +
                    '<a class="bm-link" href="history.html">Medical History →</a></div>' +
                '<div class="bm-info" id="bmInfo"></div>' +
                '<div class="bm-sub">Body Diagnostics History</div>' +
                '<div class="bm-tiles" id="bmTiles"></div>' +
                '<div class="bm-legend">' +
                    '<span><i style="background:' + COLORS.ok + '"></i>Has records</span>' +
                    '<span><i style="background:' + COLORS.warn + '"></i>Pain 7+ reported</span>' +
                    '<span><i style="background:' + COLORS.none + '"></i>No records</span>' +
                '</div>' +
            '</div>' +
        '</div>';

    var stage = root.querySelector("#bmStage");
    var rot = root.querySelector("#bmRot");
    var chip = root.querySelector("#bmChip");
    var layers = { front: root.querySelector("#bmPtsFront"), back: root.querySelector("#bmPtsBack") };
    var infoBox = root.querySelector("#bmInfo");
    var tilesBox = root.querySelector("#bmTiles");
    var SVGNS = "http://www.w3.org/2000/svg";

    /* ------------------------------------------------------------------ */
    /* Rotation                                                            */
    /* ------------------------------------------------------------------ */
    var moved = false;

    function faceOfAngle(a) {
        var n = Math.round(a / 180);
        return ((n % 2) + 2) % 2 === 0 ? "front" : "back";
    }

    function setAngle(a, animate) {
        state.angle = a;
        rot.classList.toggle("bm-dragging", !animate);
        rot.style.transform = "rotateY(" + a + "deg)";
        rot.style.webkitTransform = "rotateY(" + a + "deg)";
    }

    function regionById(id) {
        return REGIONS.filter(function (r) { return r.id === id; })[0];
    }

    function afterFaceChange() {
        var face = faceOfAngle(state.angle);
        var current = regionById(state.selected);

        if (!current || current.face !== face) {
            var onFace = REGIONS.filter(function (r) { return r.face === face; });
            var best = onFace.filter(function (r) { return state.data.map[r.id].items.length; })[0] || onFace[0];
            state.selected = best.id;
            state.listOpen = false;
        }

        render();
    }

    function rotateBy(direction) {
        setAngle(state.angle + direction * 180, true);
        afterFaceChange();
    }

    function select(id) {
        var region = regionById(id);
        state.selected = id;
        state.listOpen = false;

        if (region.face !== faceOfAngle(state.angle)) {
            setAngle(state.angle + 180, true);
        }

        render();
    }

    root.querySelector("#bmPrev").addEventListener("click", function () { rotateBy(-1); });
    root.querySelector("#bmNext").addEventListener("click", function () { rotateBy(1); });

    var drag = null;

    stage.addEventListener("pointerdown", function (e) {
        if (e.target.closest && e.target.closest(".bm-btn")) return;
        drag = { x: e.clientX, a: state.angle, id: e.pointerId, active: false };
    });

    stage.addEventListener("pointermove", function (e) {
        if (!drag) return;
        var dx = e.clientX - drag.x;

        if (!drag.active && Math.abs(dx) > 6) {
            drag.active = true;
            moved = true;
            try { stage.setPointerCapture(drag.id); } catch (err) {}
            stage.classList.add("bm-drag");
        }

        if (drag.active) setAngle(drag.a + dx * 0.9, false);
    });

    function endDrag() {
        if (!drag) return;
        var wasActive = drag.active;
        drag = null;
        stage.classList.remove("bm-drag");

        if (wasActive) {
            setAngle(Math.round(state.angle / 180) * 180, true);
            afterFaceChange();
            setTimeout(function () { moved = false; }, 0);
        }
    }

    stage.addEventListener("pointerup", endDrag);
    stage.addEventListener("pointercancel", endDrag);

    /* ------------------------------------------------------------------ */
    /* Rendering                                                           */
    /* ------------------------------------------------------------------ */
    function svgEl(name, attrs) {
        var node = document.createElementNS(SVGNS, name);
        Object.keys(attrs).forEach(function (k) { node.setAttribute(k, attrs[k]); });
        return node;
    }

    function renderPoints() {
        layers.front.innerHTML = "";
        layers.back.innerHTML = "";

        var visibleFace = faceOfAngle(state.angle);

        REGIONS.forEach(function (region) {
            var info = state.data.map[region.id];
            var status = statusOf(info);
            var color = COLORS[status];
            var layer = layers[region.face];

            region.pts.forEach(function (pt) {
                var g = svgEl("g", {
                    "class": "bm-pt" + (state.selected === region.id ? " bm-on" : ""),
                    "tabindex": region.face === visibleFace ? "0" : "-1",
                    "role": "button",
                    "aria-label": region.name + ": " + info.items.length + " related entries"
                });

                g.appendChild(svgEl("circle", { cx: pt[0], cy: pt[1], r: 26, fill: "url(#" + GLOWS[status] + ")", "pointer-events": "none" }));
                g.appendChild(svgEl("rect", { "class": "bm-ring", x: pt[0] - 18, y: pt[1] - 18, width: 36, height: 36, rx: 11, stroke: color }));
                g.appendChild(svgEl("rect", { "class": "bm-sq", x: pt[0] - 13, y: pt[1] - 13, width: 26, height: 26, rx: 8, fill: color, stroke: "#ffffff", "stroke-width": 3 }));
                g.appendChild(svgEl("circle", { cx: pt[0], cy: pt[1], r: 22, fill: "rgba(0,0,0,0)" }));

                g.addEventListener("click", function () { if (!moved) select(region.id); });
                g.addEventListener("keydown", function (e) {
                    if (e.key === "Enter" || e.key === " ") { e.preventDefault(); select(region.id); }
                });

                layer.appendChild(g);
            });
        });
    }

    function renderInfo() {
        var region = regionById(state.selected);
        var info = state.data.map[region.id];
        var count = info.items.length;

        infoBox.innerHTML = "";

        var top = el("div", "bm-info-top");
        var ico = el("div", "bm-info-ico");
        ico.innerHTML = ICONS[region.id];

        var titles = el("div");
        titles.appendChild(el("p", "bm-info-title", region.name));
        titles.appendChild(el("p", "bm-info-value",
            count === 0 ? "No records yet" : count + (count === 1 ? " entry" : " entries")));

        top.appendChild(ico);
        top.appendChild(titles);
        if (count) top.appendChild(el("span", "bm-date", "Updated " + fmtDate(info.last)));
        infoBox.appendChild(top);

        var stats = el("div", "bm-stats");
        [
            [info.records, "Medical records"],
            [info.assessments, "AI assessments"],
            [info.lastPain != null ? info.lastPain + "/10" : "—", "Last pain level"]
        ].forEach(function (s) {
            var box = el("div", "bm-stat");
            box.appendChild(el("b", null, String(s[0])));
            box.appendChild(el("span", null, s[1]));
            stats.appendChild(box);
        });
        infoBox.appendChild(stats);

        if (count === 0) {
            infoBox.appendChild(el("p", "bm-empty",
                "Save a medical record or run an AI assessment that mentions this area (e.g. " +
                region.kw.slice(0, 3).map(function (w) { return w.replace("=", ""); }).join(", ") +
                ") and it will appear here."));
        }

        var actions = el("div", "bm-actions");

        if (count) {
            var toggle = el("button", "bm-more" + (state.listOpen ? " bm-open" : ""));
            toggle.type = "button";
            toggle.innerHTML = '<span>' + (state.listOpen ? "Hide details" : "Details") + '</span>' +
                '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" ' +
                'stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"/></svg>';
            toggle.addEventListener("click", function () {
                state.listOpen = !state.listOpen;
                renderInfo();
            });
            actions.appendChild(toggle);
        }

        var a1 = el("a", "p", "Run AI Diagnosis"); a1.href = "diagnosis.html";
        var a2 = el("a", "s", "Add a record");    a2.href = "history.html";
        actions.appendChild(a1);
        actions.appendChild(a2);
        infoBox.appendChild(actions);

        if (count && state.listOpen) {
            var list = el("ul", "bm-list bm-open");
            info.items.slice(0, 8).forEach(function (item) {
                var li = el("li");
                li.appendChild(el("span", "bm-badge " + (item.kind === "record" ? "rec" : "ai"),
                    item.kind === "record" ? "Record" : "AI"));
                li.appendChild(el("span", "bm-lbl", item.label));
                li.appendChild(el("span", "bm-dt", fmtDate(item.date)));
                list.appendChild(li);
            });
            infoBox.appendChild(list);
        }
    }

    function renderTiles() {
        tilesBox.innerHTML = "";

        REGIONS.forEach(function (region) {
            var info = state.data.map[region.id];

            var tile = el("button", "bm-tile" + (state.selected === region.id ? " bm-on" : ""));
            tile.type = "button";
            tile.setAttribute("aria-label", region.name + ", " + info.items.length + " entries");
            tile.innerHTML = ICONS[region.id];
            tile.appendChild(el("span", null, region.tile));
            tile.appendChild(el("span", "bm-count" + (info.items.length ? "" : " zero"), String(info.items.length)));

            tile.addEventListener("click", function () { select(region.id); });
            tilesBox.appendChild(tile);
        });

        var all = el("a", "bm-tile");
        all.href = "history.html";
        all.setAttribute("aria-label", "All records");
        all.appendChild(el("span", "bm-all-num", String(state.data.total)));
        all.appendChild(el("span", null, "All"));
        tilesBox.appendChild(all);
    }

    function render() {
        state.data = collect();

        if (!state.selected) {
            var best = null;
            REGIONS.forEach(function (r) {
                var info = state.data.map[r.id];
                if (info.items.length && (!best || stamp(info.last) > stamp(state.data.map[best.id].last))) best = r;
            });

            var start = best || regionById("heart");
            state.selected = start.id;

            if (start.face === "back") setAngle(180, false);
        }

        chip.textContent = faceOfAngle(state.angle) === "front" ? "FRONT VIEW" : "BACK VIEW";

        renderPoints();
        renderInfo();
        renderTiles();
    }

    render();

    window.addEventListener("storage", render);
    window.addEventListener("pageshow", render);
})();