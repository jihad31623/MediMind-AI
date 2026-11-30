/* MediMind AI - glass sidebar (collapsed icon pill <-> expanded panel)
   Loaded automatically by layout.js. Keep this file next to layout.js. */
(function () {
    "use strict";

    var TOKEN = "";
    try { TOKEN = localStorage.getItem("healthBridgeToken") || ""; } catch (e) {}
    if (!TOKEN) return;

    var FILE = (window.location.pathname.split("/").pop() || "index.html").toLowerCase();
    var OPEN_KEY = "medimindSidebarOpen";
    var THEME_KEY = "healthBridgeTheme";

    function lang() { try { return localStorage.getItem("healthBridgeLanguage") === "bn" ? "bn" : "en"; } catch (e) { return "en"; } }
    var BN = {
        "Dashboard": "ড্যাশবোর্ড", "Disease Information": "রোগ তথ্য", "Symptom Checker": "উপসর্গ পরীক্ষক",
        "AI Diagnosis": "এআই ডায়াগনসিস", "AI Assistant": "এআই সহকারী", "Medical History": "মেডিকেল ইতিহাস",
        "Appointments": "অ্যাপয়েন্টমেন্ট", "All Activities": "সব কার্যক্রম", "My Profile": "আমার প্রোফাইল",
        "MAIN": "প্রধান", "HEALTH TOOLS": "স্বাস্থ্য সরঞ্জাম", "ACCOUNT": "অ্যাকাউন্ট", "Search pages": "পেজ খুঁজুন",
        "Dark mode": "ডার্ক মোড", "Log out": "লগ আউট", "Expand": "বড় করুন", "Collapse": "ছোট করুন",
        "AI health companion": "এআই স্বাস্থ্য সহচর", "Light mode": "লাইট মোড"
    };
    function tr(t) { return lang() === "bn" && BN[t] ? BN[t] : t; }

    function I(p) {
        return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + p + '</svg>';
    }
    var IC = {
        dash: I('<rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/>'),
        book: I('<path d="M4 19.5V5a2 2 0 0 1 2-2h14v14H6a2 2 0 0 0-2 2.5Z"/><path d="M6 17h14M9 7h6"/>'),
        check: I('<rect x="5" y="4" width="14" height="17" rx="2.5"/><path d="M9 4h6v3H9z"/><path d="m9 14 2 2 4-4"/>'),
        pulse: I('<polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>'),
        chat: I('<path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12Z"/><path d="M9 11h6M9 14h4"/>'),
        clock: I('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'),
        cal: I('<rect x="3" y="4" width="18" height="17" rx="3"/><path d="M8 2v4M16 2v4M3 10h18"/>'),
        list: I('<path d="M8 6h13M8 12h13M8 18h13"/><circle cx="3.5" cy="6" r="1"/><circle cx="3.5" cy="12" r="1"/><circle cx="3.5" cy="18" r="1"/>'),
        user: I('<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>'),
        search: I('<circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/>'),
        sun: I('<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>'),
        moon: I('<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8Z"/>'),
        plus: I('<path d="M12 5v14M5 12h14"/>'),
        right: I('<path d="m9 6 6 6-6 6"/>'),
        left: I('<path d="m15 6-6 6 6 6"/>'),
        out: I('<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><path d="M21 12H9"/>')
    };

    var SECTIONS = [
        { title: "MAIN", items: [
            { href: "index.html", icon: "dash", label: "Dashboard" },
            { href: "chatbot.html", icon: "chat", label: "AI Assistant" },
            { href: "appointments.html", icon: "cal", label: "Appointments", badge: true },
            { href: "history.html", icon: "clock", label: "Medical History" }
        ] },
        { title: "HEALTH TOOLS", items: [
            { href: "diseases.html", icon: "book", label: "Disease Information" },
            { href: "symptoms.html", icon: "check", label: "Symptom Checker" },
            { href: "diagnosis.html", icon: "pulse", label: "AI Diagnosis" }
        ] },
        { title: "ACCOUNT", items: [
            { href: "activities.html", icon: "list", label: "All Activities" },
            { href: "profile.html", icon: "user", label: "My Profile" }
        ] }
    ];

    var EASE = "cubic-bezier(.32,.72,0,1)";
    var css = [
        /* ===== top bar: tabs removed (sidebar does the navigation) ===== */
        ".hbnav-tabs{display:none !important}",
        ".hbnav-rail{display:none !important}",
        "html.hb-dark .hbnav-bar{background:rgba(16,24,20,.72) !important;backdrop-filter:blur(18px) saturate(1.5);-webkit-backdrop-filter:blur(18px) saturate(1.5);" +
            "border-color:rgba(255,255,255,.08) !important;box-shadow:0 10px 40px rgba(0,0,0,.45),inset 0 1px 0 rgba(255,255,255,.06) !important}",
        ".hbnav-search input{padding-left:40px !important}",

        /* ===== glass sidebar ===== */
        ".hbsb,.hbsb *{box-sizing:border-box}",
        ".hbsb{--g-bg:rgba(255,255,255,.55);--g-line:rgba(255,255,255,.75);--g-hi:rgba(255,255,255,.85);--g-tint:rgba(43,182,115,.30);" +
            "position:fixed;top:84px;left:12px;width:58px;max-height:calc(100vh - 96px);z-index:8900;display:flex;flex-direction:column;padding:10px 8px;" +
            "font-family:Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',Arial,sans-serif;color:var(--hb-ink);" +
            "background:linear-gradient(180deg,var(--g-bg) 0%,var(--g-bg) 55%,var(--g-tint) 100%);" +
            "backdrop-filter:blur(22px) saturate(1.6);-webkit-backdrop-filter:blur(22px) saturate(1.6);" +
            "border:1px solid var(--g-line);border-radius:29px;" +
            "box-shadow:0 18px 44px rgba(20,50,35,.18),inset 0 1px 0 rgba(255,255,255,.9);" +
            "transition:width .5s " + EASE + ",border-radius .5s " + EASE + ",transform .4s " + EASE + "}",
        "html.hb-dark .hbsb{--g-bg:rgba(22,32,28,.62);--g-line:rgba(255,255,255,.11);--g-hi:rgba(255,255,255,.09);--g-tint:rgba(52,211,153,.22);" +
            "box-shadow:0 22px 50px rgba(0,0,0,.55),inset 0 1px 0 rgba(255,255,255,.10)}",
        ".hbsb.open{width:252px;border-radius:26px}",

        /* header */
        ".hbsb-head{display:flex;align-items:center;gap:10px;min-height:42px;padding:0 0 0 1px}",
        ".hbsb-mark{width:40px;height:40px;flex-shrink:0;border-radius:13px;display:grid;place-items:center;color:#fff;" +
            "background:linear-gradient(145deg,#2bb673,#0f6b49);box-shadow:0 4px 12px rgba(15,107,73,.35);transition:transform .5s " + EASE + "}",
        ".hbsb.open .hbsb-mark{transform:rotate(360deg)}",
        ".hbsb-mark svg{width:21px;height:21px;stroke-width:2.6}",
        ".hbsb-brand{flex:1;min-width:0;line-height:1.2;max-width:0;opacity:0;overflow:hidden;white-space:nowrap;transform:translateX(-10px);" +
            "transition:max-width .5s " + EASE + ",opacity .2s,transform .35s " + EASE + "}",
        ".hbsb.open .hbsb-brand{max-width:140px;opacity:1;transform:none;transition-delay:0s,.12s,.12s}",
        ".hbsb-brand b{display:block;font-size:14.5px;font-weight:800;letter-spacing:-.3px}",
        ".hbsb-brand small{display:block;font-size:10.5px;color:var(--hb-mut);white-space:nowrap}",

        /* the small round expand/collapse button on the edge */
        ".hbsb-toggle{position:absolute;top:16px;right:-13px;width:26px;height:26px;padding:0;margin:0;border-radius:50%;border:1px solid var(--g-line);" +
            "background:var(--hb-card);color:var(--hb-ink);display:grid;place-items:center;cursor:pointer;box-shadow:0 4px 12px rgba(0,0,0,.2);z-index:3;" +
            "transition:right .5s " + EASE + ",top .5s " + EASE + ",transform .2s,background .2s,box-shadow .5s}",
        ".hbsb-toggle svg{width:13px;height:13px;stroke-width:2.6;transition:transform .5s " + EASE + "}",
        ".hbsb-toggle:hover{transform:scale(1.14)}",
        ".hbsb.open .hbsb-toggle{right:10px;top:17px;box-shadow:none;background:var(--g-hi)}",
        ".hbsb.open .hbsb-toggle svg{transform:rotate(180deg)}",

        /* search */
        ".hbsb-search{position:relative;margin:12px 0 6px;height:42px;flex-shrink:0}",
        ".hbsb-search>svg{position:absolute;left:12px;top:50%;width:17px;height:17px;margin-top:-8.5px;color:var(--hb-mut);pointer-events:none;z-index:1}",
        ".hbsb-search input{width:100%;height:42px;padding:0 12px 0 40px !important;border:1px solid transparent;border-radius:14px;" +
            "background:transparent;color:var(--hb-ink);font-size:13px;outline:none;font-family:inherit;opacity:0;pointer-events:none;" +
            "transition:opacity .25s,background .3s,border-color .3s,box-shadow .2s}",
        ".hbsb.open .hbsb-search input{opacity:1;pointer-events:auto;background:var(--g-hi);border-color:var(--g-line);transition-delay:.1s,.1s,.1s,0s}",
        ".hbsb-search input::placeholder{color:var(--hb-mut)}",
        ".hbsb-search input:focus{border-color:var(--hb-accent);box-shadow:0 0 0 3px var(--hb-accent-soft)}",
        ".hbsb-sbtn{position:absolute;inset:0;border:0;background:transparent;border-radius:14px;cursor:pointer;padding:0;margin:0;z-index:2;transition:background .2s}",
        ".hbsb-sbtn:hover{background:var(--g-hi)}",
        ".hbsb.open .hbsb-sbtn{display:none}",

        /* scroll body */
        ".hbsb-body{flex:1;min-height:0;overflow:visible;display:flex;flex-direction:column;gap:2px}",
        ".hbsb.open .hbsb-body{overflow-y:auto;overflow-x:hidden;scrollbar-width:none}",
        ".hbsb.open .hbsb-body::-webkit-scrollbar{display:none}",
        ".hbsb-sec{position:relative;height:16px;margin:6px 0 2px;flex-shrink:0;transition:height .4s " + EASE + "}",
        ".hbsb-sec::before{content:'';position:absolute;left:11px;right:11px;top:50%;height:1px;background:var(--hb-line);transition:opacity .25s}",
        ".hbsb.open .hbsb-sec::before{opacity:0}",
        ".hbsb-sec span{position:absolute;left:10px;top:2px;font-size:10px;font-weight:800;letter-spacing:1.3px;color:var(--hb-mut);white-space:nowrap;" +
            "opacity:0;transform:translateX(-8px);transition:opacity .2s,transform .35s " + EASE + "}",
        ".hbsb.open .hbsb-sec span{opacity:1;transform:none;transition-delay:calc(var(--i,0) * 35ms + 120ms)}",
        ".hbsb-sec:first-child::before{opacity:0}",

        /* nav items */
        ".hbsb-item{position:relative;display:flex;align-items:center;gap:12px;height:42px;flex-shrink:0;padding:0 0 0 11px;border-radius:15px;color:var(--hb-ink2);" +
            "text-decoration:none;font-size:13.5px;font-weight:600;white-space:nowrap;border:1px solid transparent;transition:background .2s,color .2s,border-color .2s,box-shadow .2s}",
        ".hbsb-item svg{width:20px;height:20px;flex-shrink:0;transition:transform .25s}",
        ".hbsb-item:hover svg{transform:scale(1.1)}",
        ".hbsb-item .t{display:block;max-width:0;opacity:0;overflow:hidden;text-overflow:ellipsis;transform:translateX(-10px);" +
            "transition:max-width .5s " + EASE + ",opacity .2s,transform .4s " + EASE + "}",
        ".hbsb.open .hbsb-item .t{max-width:150px;opacity:1;transform:none;transition-delay:0s,calc(var(--i,0) * 35ms + 120ms),calc(var(--i,0) * 35ms + 120ms)}",
        ".hbsb-item:hover{background:var(--g-hi);color:var(--hb-ink)}",
        ".hbsb-item.on{background:var(--g-hi);color:var(--hb-ink);border-color:var(--g-line);" +
            "box-shadow:0 6px 16px rgba(20,60,40,.14),inset 0 1px 0 rgba(255,255,255,.55)}",
        ".hbsb-item.on svg{color:var(--hb-accent)}",
        "html.hb-dark .hbsb-item.on{box-shadow:0 6px 18px rgba(0,0,0,.4),0 0 0 1px rgba(52,211,153,.12) inset,0 0 24px rgba(52,211,153,.10)}",
        ".hbsb-badge{position:absolute;top:3px;right:3px;display:none;min-width:16px;height:16px;padding:0 4px;border-radius:9px;background:#e5484d;color:#fff;font-size:9.5px;font-weight:800;" +
            "align-items:center;justify-content:center;border:2px solid var(--hb-card);transition:top .4s " + EASE + ",right .4s " + EASE + ",border-color .3s}",
        ".hbsb-badge.on{display:inline-flex}",
        ".hbsb.open .hbsb-badge{top:11px;right:10px;border-color:transparent;min-width:19px;height:19px;font-size:10.5px}",
        ".hbsb-item.hide{display:none}",

        /* tooltips (collapsed only) */
        ".hbsb:not(.open) [data-tip]::after{content:attr(data-tip);position:absolute;left:calc(100% + 16px);top:50%;transform:translate(-6px,-50%) scale(.96);padding:6px 12px;" +
            "border-radius:10px;background:var(--hb-card);color:var(--hb-ink);border:1px solid var(--hb-line);font-size:12px;font-weight:700;white-space:nowrap;" +
            "box-shadow:0 8px 22px rgba(0,0,0,.2);pointer-events:none;opacity:0;transition:opacity .15s,transform .2s " + EASE + ";z-index:5}",
        ".hbsb:not(.open) [data-tip]:hover::after{opacity:1;transform:translate(0,-50%) scale(1)}",

        /* footer: night mode */
        ".hbsb-foot{margin-top:6px;flex-shrink:0}",
        ".hbsb-night{display:flex;align-items:center;gap:12px;height:42px;padding:0 0 0 11px;border-radius:15px;border:0;background:transparent;" +
            "color:var(--hb-ink2);font-weight:600;font-size:13.5px;font-family:inherit;cursor:pointer;width:100%;margin:0;text-align:left;position:relative;white-space:nowrap}",
        ".hbsb-night:hover{background:var(--g-hi);color:var(--hb-ink)}",
        ".hbsb-night svg{width:20px;height:20px;flex-shrink:0}",
        ".hbsb-night .ic{display:grid;place-items:center;transition:transform .5s " + EASE + "}",
        "html.hb-dark .hbsb-night .ic{transform:rotate(360deg)}",
        ".hbsb-night .t{flex:1;max-width:0;opacity:0;overflow:hidden;transform:translateX(-10px);transition:max-width .5s " + EASE + ",opacity .2s,transform .4s " + EASE + "}",
        ".hbsb.open .hbsb-night .t{max-width:120px;opacity:1;transform:none;transition-delay:0s,.45s,.45s}",
        ".hbsb-night .sw{flex-shrink:0;width:0;height:22px;margin-right:0;border-radius:12px;background:rgba(120,135,128,.45);position:relative;opacity:0;overflow:hidden;" +
            "transition:width .5s " + EASE + ",margin .5s " + EASE + ",opacity .2s,background .3s}",
        ".hbsb.open .hbsb-night .sw{width:38px;margin-right:10px;opacity:1;transition-delay:0s,0s,.45s,0s}",
        ".hbsb-night .sw::after{content:'';position:absolute;top:2px;left:2px;width:18px;height:18px;border-radius:50%;background:#fff;box-shadow:0 2px 5px rgba(0,0,0,.3);transition:transform .35s " + EASE + "}",
        "html.hb-dark .hbsb-night .sw{background:var(--hb-accent)}",
        "html.hb-dark .hbsb-night .sw::after{transform:translateX(16px)}",

        /* small screens: slide-in drawer, always expanded */
        "@media (max-width:920px){" +
            ".hbsb{transform:translateX(-120%);z-index:9300}" +
            ".hbnav-open .hbsb{transform:none}" +
            ".hbsb .hbsb-toggle{display:none}}",

        /* ===== MORE BEAUTIFUL DARK MODE (all pages + dashboard) ===== */
        "html.hb-dark{--hb-bg:#090e0c;--hb-card:#111915;--hb-soft:#18231e;--hb-ink:#eaf4ee;--hb-ink2:#c5d6cd;--hb-mut:#8aa093;" +
            "--hb-line:rgba(255,255,255,.07);--hb-accent:#34d399;--hb-accent-soft:rgba(52,211,153,.13);--hb-btn2:#10b981;--hb-btn-ink:#03231a;" +
            "--hb-hero-a:#0a4634;--hb-hero-b:#14916a;--hb-shadow:0 1px 0 rgba(255,255,255,.04) inset,0 24px 48px -24px rgba(0,0,0,.7)}",
        "html.hb-dark body{background:radial-gradient(900px 520px at 88% -8%,rgba(52,211,153,.11),transparent 62%)," +
            "radial-gradient(760px 520px at -8% 108%,rgba(56,130,246,.08),transparent 60%),var(--hb-bg) !important;background-attachment:fixed !important}",
        "html.hb-dark body .card,html.hb-dark body .checker-card,html.hb-dark body .diagnosis-form-card,html.hb-dark body .content-card,html.hb-dark body .disease-library,html.hb-dark body .result-card,html.hb-dark body .form-panel{" +
            "background:linear-gradient(180deg,rgba(255,255,255,.045),rgba(255,255,255,0) 45%),var(--hb-card) !important;" +
            "border:1px solid rgba(255,255,255,.08) !important;box-shadow:0 1px 0 rgba(255,255,255,.05) inset,0 26px 50px -26px rgba(0,0,0,.75) !important}",
        "html.hb-dark body .container>.card{background:transparent !important;border:0 !important;box-shadow:none !important}",
        "html.hb-dark body .chat-card{background:var(--hb-card) !important;border:1px solid rgba(255,255,255,.08) !important;box-shadow:0 26px 50px -26px rgba(0,0,0,.75) !important}",
        "html.hb-dark body .hero,html.hb-dark body .disease-hero,html.hb-dark body .symptom-hero,html.hb-dark body .welcome-section{" +
            "background:radial-gradient(520px 260px at 90% 0%,rgba(110,255,200,.20),transparent 60%),linear-gradient(118deg,var(--hb-hero-a),var(--hb-hero-b)) !important;" +
            "box-shadow:0 30px 60px -28px rgba(52,211,153,.45),0 0 0 1px rgba(255,255,255,.08) inset !important}",
        "html.hb-dark body .chat-card .header{background:linear-gradient(118deg,var(--hb-hero-a),var(--hb-hero-b)) !important}",
        "html.hb-dark body input:not([type=range]):not([type=checkbox]):not([type=radio]),html.hb-dark body select,html.hb-dark body textarea{" +
            "background:rgba(255,255,255,.04) !important;border:1px solid rgba(255,255,255,.09) !important}",
        "html.hb-dark body input:focus,html.hb-dark body select:focus,html.hb-dark body textarea:focus{background:rgba(52,211,153,.06) !important;border-color:var(--hb-accent) !important}",
        "html.hb-dark body .history-item,html.hb-dark body .appointment-item,html.hb-dark body .disease-card,html.hb-dark body .result-item,html.hb-dark body .symptom-option{" +
            "background:rgba(255,255,255,.035) !important;border:1px solid rgba(255,255,255,.07) !important}",
        "html.hb-dark body .history-item:hover,html.hb-dark body .appointment-item:hover,html.hb-dark body .disease-card:hover{" +
            "border-color:rgba(52,211,153,.55) !important;box-shadow:0 0 0 1px rgba(52,211,153,.2),0 18px 40px -22px rgba(52,211,153,.35) !important}",
        "html.hb-dark body .form-actions button:not(.cancel-button),html.hb-dark body .review-button,html.hb-dark body .primary-button,html.hb-dark body #analyzeButton,html.hb-dark body #sendButton,html.hb-dark body .save{" +
            "background:linear-gradient(120deg,#34d399,#10b981) !important;color:#03231a !important;box-shadow:0 12px 30px -10px rgba(52,211,153,.55) !important}",
        "html.hb-dark body .welcome-section .primary-button{background:#fff !important;color:#0a4634 !important}",
        "html.hb-dark body .message.user{background:linear-gradient(120deg,#34d399,#10b981) !important;color:#03231a !important}",
        "html.hb-dark body .message.bot,html.hb-dark body .bot{background:rgba(255,255,255,.05) !important}",
        "html.hb-dark body #messages{background:transparent !important}",
        "html.hb-dark body .input-section{background:rgba(255,255,255,.02) !important}",
        "html.hb-dark ::selection{background:rgba(52,211,153,.35);color:#fff}",
        "html.hb-dark{scrollbar-color:rgba(255,255,255,.18) transparent}",
        "html.hb-dark .hbbot-win{background:#111915;border-color:rgba(255,255,255,.1)}",
        "html.hb-dark .hbbot-msgs{background:#0d1411}",
        "html.hb-dark .hbbot-msg.bot{background:rgba(255,255,255,.06);color:#d7e6dd;border-color:rgba(255,255,255,.08)}",
        "html.hb-dark .hbbot-form,html.hb-dark .hbbot-foot{background:#111915;border-color:rgba(255,255,255,.08)}",
        "html.hb-dark .hbbot-input{background:rgba(255,255,255,.05);border-color:rgba(255,255,255,.1);color:#eaf4ee}",
        "html.hb-dark .hbbot-chip{background:rgba(52,211,153,.1);border-color:rgba(52,211,153,.3);color:#6ee7b7}",
        "html.hb-dark .hbbot-fab{background:#111915}"
    ].join("\n");

    var st = document.createElement("style");
    st.id = "hbsb-style";
    st.textContent = css;
    document.head.appendChild(st);

    function esc(s) {
        return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
            return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
        });
    }
    function readJSON(k, f) { try { var v = JSON.parse(localStorage.getItem(k) || "null"); return v == null ? f : v; } catch (e) { return f; } }

    function countUpcoming() {
        var list = readJSON("healthBridgeAppointments", []);
        if (!Array.isArray(list)) return 0;
        var now = Date.now();
        return list.filter(function (a) {
            var d = a && a.date ? new Date(a.date + (a.time ? "T" + a.time : "T23:59")) : null;
            return d && !isNaN(d.getTime()) && d.getTime() >= now;
        }).length;
    }

    function build() {
        if (document.querySelector(".hbsb")) return;

        var stored = false;
        try { stored = localStorage.getItem(OPEN_KEY) === "1"; } catch (e) {}
        var mq = window.matchMedia ? window.matchMedia("(max-width:920px)") : { matches: false };

        var dark = document.documentElement.classList.contains("hb-dark");
        var idx = 0;
        var html = "";
        html += '<div class="hbsb-head"><span class="hbsb-mark">' + I('<path d="M12 5v14M5 12h14"/>') + '</span>' +
            '<div class="hbsb-brand"><b>MediMind</b><small>' + tr("AI health companion") + '</small></div></div>' +
            '<button type="button" class="hbsb-toggle" id="hbsbToggle" aria-label="Expand" data-tip="' + tr("Expand") + '">' + IC.right + '</button>';
        html += '<div class="hbsb-search"><button type="button" class="hbsb-sbtn" id="hbsbSbtn" data-tip="' + tr("Search pages") + '" aria-label="Search"></button>' +
            IC.search + '<input id="hbsbQ" type="search" placeholder="' + tr("Search pages") + '" autocomplete="off"></div>';
        html += '<div class="hbsb-body">';
        SECTIONS.forEach(function (s) {
            html += '<div class="hbsb-sec"><span style="--i:' + idx + '">' + tr(s.title) + '</span></div>';
            s.items.forEach(function (it) {
                idx++;
                html += '<a class="hbsb-item' + (it.href === FILE ? " on" : "") + '" href="' + it.href + '" style="--i:' + idx + '" data-tip="' + tr(it.label) + '" data-name="' + esc(it.label.toLowerCase()) + '">' +
                    IC[it.icon] + '<span class="t">' + tr(it.label) + '</span>' +
                    (it.badge ? '<span class="hbsb-badge" id="hbsbBadge"></span>' : "") + '</a>';
            });
        });
        html += '</div>';
        html += '<div class="hbsb-foot">' +
            '<button type="button" class="hbsb-night" id="hbsbNight" data-tip="' + tr(dark ? "Light mode" : "Dark mode") + '">' +
                '<span class="ic" id="hbsbNightIco">' + (dark ? IC.sun : IC.moon) + '</span><span class="t">' + tr("Dark mode") + '</span><span class="sw"></span></button>' +
            '</div>';

        var sb = document.createElement("aside");
        sb.className = "hbsb";
        sb.innerHTML = html;
        document.body.appendChild(sb);

        /* open on first paint without playing the animation */
        if (mq.matches || stored) {
            sb.style.transition = "none";
            sb.classList.add("open");
            sb.offsetWidth;
            sb.style.transition = "";
        }

        var toggle = sb.querySelector("#hbsbToggle");
        function paintToggle() {
            var o = sb.classList.contains("open");
            toggle.setAttribute("data-tip", tr(o ? "Collapse" : "Expand"));
            toggle.setAttribute("aria-label", o ? "Collapse" : "Expand");
        }
        function setOpen(o) {
            sb.classList.toggle("open", o);
            if (!mq.matches) { try { localStorage.setItem(OPEN_KEY, o ? "1" : "0"); } catch (e) {} }
            paintToggle();
        }
        paintToggle();
        toggle.addEventListener("click", function () { setOpen(!sb.classList.contains("open")); });
        sb.querySelector("#hbsbSbtn").addEventListener("click", function () {
            setOpen(true);
            setTimeout(function () { sb.querySelector("#hbsbQ").focus(); }, 420);
        });
        if (mq.addEventListener) {
            mq.addEventListener("change", function () {
                var s2 = false;
                try { s2 = localStorage.getItem(OPEN_KEY) === "1"; } catch (e) {}
                sb.classList.toggle("open", mq.matches || s2);
                paintToggle();
            });
        }

        /* search filter */
        var q = sb.querySelector("#hbsbQ");
        q.addEventListener("input", function () {
            var t = q.value.trim().toLowerCase();
            sb.querySelectorAll(".hbsb-item").forEach(function (a) {
                a.classList.toggle("hide", !!t && a.getAttribute("data-name").indexOf(t) === -1 && a.textContent.toLowerCase().indexOf(t) === -1);
            });
        });
        q.addEventListener("keydown", function (e) {
            if (e.key === "Enter") {
                var f = sb.querySelector(".hbsb-item:not(.hide)");
                if (f) window.location.href = f.getAttribute("href");
            }
        });

        /* appointments badge */
        var badge = sb.querySelector("#hbsbBadge");
        function refresh() {
            var n = countUpcoming();
            if (badge) { badge.textContent = String(n); badge.classList.toggle("on", n > 0); }
        }
        refresh();
        window.addEventListener("storage", refresh);
        window.addEventListener("pageshow", refresh);

        /* dark mode (circular reveal) */
        var ico = sb.querySelector("#hbsbNightIco");
        var nightBtn = sb.querySelector("#hbsbNight");
        function paintNight() {
            var d = document.documentElement.classList.contains("hb-dark");
            ico.innerHTML = d ? IC.sun : IC.moon;
            nightBtn.setAttribute("data-tip", tr(d ? "Light mode" : "Dark mode"));
        }
        nightBtn.addEventListener("click", function () {
            var wantDark = !document.documentElement.classList.contains("hb-dark");
            var root = document.documentElement;
            function apply() {
                root.classList.toggle("hb-dark", wantDark);
                try { localStorage.setItem(THEME_KEY, wantDark ? "dark" : "light"); } catch (e) {}
                paintNight();
                window.dispatchEvent(new Event("hb-theme"));
            }
            var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
            if (!document.startViewTransition || reduce) { apply(); return; }
            var r = nightBtn.getBoundingClientRect();
            var x = r.left + r.width / 2, y = r.top + r.height / 2;
            var rad = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
            var t = document.startViewTransition(apply);
            t.ready.then(function () {
                root.animate({ clipPath: ["circle(0px at " + x + "px " + y + "px)", "circle(" + rad + "px at " + x + "px " + y + "px)"] },
                    { duration: 650, easing: "ease-in-out", pseudoElement: "::view-transition-new(root)" });
            }).catch(function () {});
        });
        paintNight();

        /* mobile: close drawer when a link is chosen */
        sb.addEventListener("click", function (e) {
            if (e.target.closest(".hbsb-item")) document.body.classList.remove("hbnav-open");
        });
    }

    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", build);
    else build();
})();

/* ===== hover to open / leave to close ===== */
(function () {
    var style = document.createElement("style");
    style.textContent = ".hbsb-toggle{display:none !important}";
    document.head.appendChild(style);

    var KEEP = "medimindSbKeep";

    function init() {
        var sb = document.querySelector(".hbsb");
        if (!sb) { setTimeout(init, 50); return; }
        var mq = window.matchMedia("(max-width:920px)");
        var input = sb.querySelector("#hbsbQ");
        var timer = null;
        var keep = false;
        try {
            keep = sessionStorage.getItem(KEEP) === "1";
            sessionStorage.removeItem(KEEP);
            localStorage.setItem("medimindSidebarOpen", "0");
        } catch (e) {}

        function setOpen(o) { if (!mq.matches) sb.classList.toggle("open", o); }

        if (!mq.matches) {
            if (keep) {
                /* the user clicked a link inside the sidebar: new page starts open, no animation */
                sb.style.transition = "none";
                sb.classList.add("open");
                sb.offsetWidth;
                sb.style.transition = "";
                /* close as soon as the mouse is somewhere else */
                var once = function (e) {
                    document.removeEventListener("mousemove", once);
                    if (!sb.matches(":hover")) setOpen(false);
                };
                document.addEventListener("mousemove", once);
            } else {
                sb.classList.remove("open");
            }
        }

        /* remember "mouse was on the sidebar" when a link is clicked */
        sb.addEventListener("pointerdown", function () {
            try { sessionStorage.setItem(KEEP, "1"); } catch (e) {}
        });

        sb.addEventListener("mouseenter", function () {
            clearTimeout(timer);
            setOpen(true);
        });
        sb.addEventListener("mouseleave", function () {
            clearTimeout(timer);
            try { sessionStorage.removeItem(KEEP); } catch (e) {}
            timer = setTimeout(function () {
                if (document.activeElement === input) return;   // still typing in search
                setOpen(false);
            }, 140);
        });
        input.addEventListener("blur", function () {
            timer = setTimeout(function () { if (!sb.matches(":hover")) setOpen(false); }, 140);
        });
    }
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
    else init();
})();