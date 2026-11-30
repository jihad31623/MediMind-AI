/* MediMind AI - shared shell (floating top bar + icon rail + light/dark theme)
   Include in <head> of every page:  <script src="layout.js"></script> */

(function () {
    "use strict";

    var FILE = (function () {
        var p = window.location.pathname.split("/");
        return (p[p.length - 1] || "index.html").toLowerCase();
    })();
    var IS_HOME = FILE === "index.html" || FILE === "";

    /* ---- login guard: every inner page needs a logged-in user ---- */
    var API_BASE = "http://127.0.0.1:5000";
    var TOKEN = "";
    try { TOKEN = localStorage.getItem("healthBridgeToken") || ""; } catch (e) {}

    function leaveToLanding() {
        try {
            localStorage.removeItem("healthBridgeToken");
            localStorage.removeItem("healthBridgeUser");
            sessionStorage.setItem("healthBridgeNext", FILE || "index.html");
        } catch (e) {}
        window.location.replace("landing.html?login=1");
    }

    if (!TOKEN) {
        leaveToLanding();
        return;
    }

    /* token still valid? (if the server is offline we keep the user in) */
    try {
        fetch(API_BASE + "/api/me", { headers: { Authorization: "Bearer " + TOKEN } })
            .then(function (r) { if (r.status === 401) leaveToLanding(); })
            .catch(function () {});
    } catch (e) {}

    function I(paths) {
        return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" ' +
            'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + paths + '</svg>';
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
        bell: I('<path d="M6 8a6 6 0 0 1 12 0c0 7 3 8 3 8H3s3-1 3-8"/><path d="M10 21h4"/>'),
        search: I('<circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/>'),
        sun: I('<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>'),
        moon: I('<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8Z"/>'),
        plus: I('<path d="M12 5v14M5 12h14"/>'),
        menu: I('<path d="M4 7h16M4 12h16M4 17h16"/>'),
        logout: I('<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><path d="M21 12H9"/>')
    };

    var LINKS = [
        { href: "index.html",        icon: "dash",  label: "Dashboard",           tab: "Dashboard",    kw: "home overview body map" },
        { href: "diseases.html",     icon: "book",  label: "Disease Information", tab: "Diseases", kw: "disease library learn illness" },
        { href: "symptoms.html",     icon: "check", label: "Symptom Checker",     tab: "Symptoms",     kw: "symptom check fever pain" },
        { href: "diagnosis.html",    icon: "pulse", label: "AI Diagnosis",        tab: "Diagnosis",    kw: "ai assess diagnose" },
        { href: "chatbot.html",      icon: "chat",  label: "AI Assistant",        tab: "Assistant",    kw: "chat bot ask question" },
        { href: "history.html",      icon: "clock", label: "Medical History",     tab: "History",      kw: "record medical medicine" },
        { href: "appointments.html", icon: "cal",   label: "Appointments",        tab: "Appointments", kw: "doctor book visit" },
        { href: "activities.html",   icon: "list",  label: "All Activities",      kw: "activity log recent" },
        { href: "profile.html",      icon: "user",  label: "My Profile",          kw: "account blood group settings" }
    ];


    /* ---- language (EN / বাংলা) : one switch in the top bar for every page ---- */
    var LANG_KEY = "healthBridgeLanguage";
    function curLang() {
        try { return localStorage.getItem(LANG_KEY) === "bn" ? "bn" : "en"; } catch (e) { return "en"; }
    }
    var BN = {
        "Dashboard": "ড্যাশবোর্ড", "Diseases": "রোগ", "Symptoms": "উপসর্গ", "Diagnosis": "ডায়াগনসিস",
        "Assistant": "সহকারী", "History": "ইতিহাস", "Appointments": "অ্যাপয়েন্টমেন্ট",
        "Disease Information": "রোগ তথ্য", "Symptom Checker": "উপসর্গ পরীক্ষক", "AI Diagnosis": "এআই ডায়াগনসিস",
        "AI Assistant": "এআই সহকারী", "Medical History": "মেডিকেল ইতিহাস", "All Activities": "সব কার্যক্রম",
        "My Profile": "আমার প্রোফাইল", "AI health companion": "এআই স্বাস্থ্য সহচর", "Search pages": "পেজ খুঁজুন",
        "New": "নতুন", "Create": "তৈরি করুন", "New AI diagnosis": "নতুন এআই ডায়াগনসিস",
        "Add medical record": "মেডিকেল রেকর্ড যোগ করুন", "Book appointment": "অ্যাপয়েন্টমেন্ট বুক করুন",
        "Ask the assistant": "সহকারীকে জিজ্ঞাসা করুন", "My Account": "আমার অ্যাকাউন্ট",
        "Good morning": "শুভ সকাল", "Good afternoon": "শুভ বিকাল", "Good evening": "শুভ সন্ধ্যা",
        "Upcoming appointments": "আসন্ন অ্যাপয়েন্টমেন্ট", "You are all caught up": "সবকিছু ঠিক আছে",
        "No upcoming appointments. Book one from the New menu.": "কোনো আসন্ন অ্যাপয়েন্টমেন্ট নেই। “নতুন” মেনু থেকে বুক করুন।",
        "Appointment": "অ্যাপয়েন্টমেন্ট", "No page matches": "কোনো পেজ মেলেনি",
        "Log out": "লগ আউট", "Notifications": "নোটিফিকেশন", "Light mode": "লাইট মোড", "Dark mode": "ডার্ক মোড"
    };
    function tr(text) { return curLang() === "bn" && BN[text] ? BN[text] : text; }
    function locale() { return curLang() === "bn" ? "bn-BD" : undefined; }

    /* ---- theme (light / dark on every page) ---- */
    var THEME_KEY = "healthBridgeTheme";
    function storedDark() {
        try { return localStorage.getItem(THEME_KEY) === "dark"; } catch (e) { return false; }
    }
    if (storedDark()) document.documentElement.classList.add("hb-dark");

    /* ---- CSS goes in immediately (head) so the old sidebar never flashes ---- */
    var css = [
        ":root{--hb-bg:#eef1ec;--hb-card:#ffffff;--hb-soft:#f2f4f0;--hb-ink:#18231e;--hb-mut:#76857d;" +
            "--hb-line:rgba(24,35,30,.09);--hb-accent:#1d7a52;--hb-accent-soft:#e3f3ea;--hb-mint:#4be0a3;" +
            "--hb-dark:#141a17;--hb-shadow:0 1px 2px rgba(20,40,30,.04),0 10px 30px rgba(20,40,30,.06);" +
            "--hb-ink2:#3f5249;--hb-hero-a:#0f6b49;--hb-hero-b:#2bb673;--hb-btn2:#2bb673;--hb-btn-ink:#ffffff;" +
            "--hb-warn-bg:#fff8e7;--hb-warn-line:#f1e3b8;--hb-warn-ink:#7a5f1c;--hb-danger-bg:#fdeceb;--hb-danger-ink:#b83b30}",
        "html.hb-dark{--hb-bg:#0c1210;--hb-card:#151e1a;--hb-soft:#1c2823;--hb-ink:#e8f1ec;--hb-mut:#8da398;" +
            "--hb-line:rgba(255,255,255,.08);--hb-accent:#3ccf91;--hb-accent-soft:rgba(60,207,145,.14);" +
            "--hb-dark:#e8f1ec;--hb-shadow:0 1px 2px rgba(0,0,0,.3),0 12px 32px rgba(0,0,0,.35);" +
            "--hb-ink2:#c2d3ca;--hb-hero-a:#0b3f2d;--hb-hero-b:#1d8f62;--hb-btn2:#22b57c;--hb-btn-ink:#04251a;" +
            "--hb-warn-bg:rgba(245,185,66,.10);--hb-warn-line:rgba(245,185,66,.28);--hb-warn-ink:#ebca7a;--hb-danger-bg:rgba(229,72,77,.15);--hb-danger-ink:#ff8f8b}",
        "::view-transition-old(root),::view-transition-new(root){animation:none;mix-blend-mode:normal}",
        "::view-transition-old(root){z-index:1}::view-transition-new(root){z-index:2}",

        "aside.sidebar{display:none !important}",
        ".main-content{width:100% !important}",
        ".app{min-height:calc(100vh - 84px) !important}",
        "html{background:var(--hb-bg)}",
        "body{padding:84px 12px 0 80px !important;background:var(--hb-bg) !important;color-scheme:light}",
        "html.hb-dark body{color-scheme:dark;color:var(--hb-ink)}",
        "a.back-button,a.diagnosis-back,a.back,#backButton{display:none !important}",
        ".top-actions{justify-content:flex-end !important}",

        /* floating top bar */
        ".hbnav-bar,.hbnav-rail,.hbnav-bar *,.hbnav-rail *{box-sizing:border-box}",
        ".hbnav-bar{position:fixed;top:12px;left:12px;right:12px;height:60px;z-index:9000;display:flex;align-items:center;gap:12px;" +
            "padding:0 10px 0 10px;background:var(--hb-card);border:1px solid var(--hb-line);border-radius:22px;box-shadow:var(--hb-shadow);" +
            "font-family:Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',Arial,sans-serif;color:var(--hb-ink)}",
        ".hbnav-bar button,.hbnav-rail button,.hbnav-bar a,.hbnav-rail a{font-family:inherit}",
        ".hbnav-brand{display:flex;align-items:center;gap:10px;text-decoration:none;color:var(--hb-ink);flex-shrink:0}",
        ".hbnav-mark{width:40px;height:40px;border-radius:13px;display:grid;place-items:center;color:#fff;" +
            "background:linear-gradient(145deg,#2bb673,#0f6b49);box-shadow:0 4px 10px rgba(15,107,73,.28)}",
        ".hbnav-mark svg{width:22px;height:22px;stroke-width:2.6}",
        ".hbnav-brand b{display:block;font-size:15px;font-weight:800;letter-spacing:-.3px;line-height:1.15}",
        ".hbnav-brand small{display:block;font-size:11px;color:var(--hb-mut);line-height:1.2}",

        ".hbnav-tabs{display:flex;gap:2px;padding:4px;margin-left:10px;border-radius:999px;background:var(--hb-soft)}",
        ".hbnav-tab{padding:8px 12px;border-radius:999px;font-size:13px;font-weight:600;color:var(--hb-mut);text-decoration:none;" +
            "white-space:nowrap;transition:background .2s,color .2s}",
        ".hbnav-tab:hover{color:var(--hb-ink)}",
        ".hbnav-lang{display:flex;gap:2px;padding:3px;border-radius:999px;background:var(--hb-soft);flex-shrink:0}",
        ".hbnav-lang button{border:0;padding:7px 12px;border-radius:999px;background:transparent;color:var(--hb-mut);font-size:12.5px;font-weight:700;cursor:pointer;font-family:inherit;transform:none;opacity:1;margin:0}",
        ".hbnav-lang button.on{background:var(--hb-dark);color:var(--hb-card)}",
        ".hbnav-lang button:hover{transform:none;opacity:1;color:var(--hb-ink)}",
        ".hbnav-lang button.on:hover{color:var(--hb-card)}",
        ".hbnav-tab.on{background:var(--hb-dark);color:var(--hb-card)}",
        ".hbnav-gap{flex:1}",

        ".hbnav-search{position:relative;width:170px;flex-shrink:1;min-width:110px}",
        ".hbnav-search>svg{position:absolute;left:13px;top:50%;width:16px;height:16px;margin-top:-8px;color:var(--hb-mut);pointer-events:none}",
        ".hbnav-search input{width:100%;height:40px;padding:0 44px 0 38px;border:1px solid var(--hb-line);border-radius:999px;" +
            "background:var(--hb-soft);color:var(--hb-ink);font-size:13px;outline:none;font-family:inherit}",
        ".hbnav-search input:focus{border-color:var(--hb-accent);background:var(--hb-card);box-shadow:0 0 0 3px var(--hb-accent-soft)}",
        ".hbnav-search kbd{position:absolute;right:10px;top:50%;transform:translateY(-50%);padding:2px 7px;border-radius:7px;" +
            "background:var(--hb-card);border:1px solid var(--hb-line);color:var(--hb-mut);font:600 10px/1.4 inherit;pointer-events:none}",

        ".hbnav-pop{position:absolute;top:calc(100% + 10px);right:0;min-width:230px;padding:8px;border-radius:18px;z-index:9100;" +
            "background:var(--hb-card);border:1px solid var(--hb-line);box-shadow:0 18px 44px rgba(10,30,20,.18);" +
            "opacity:0;visibility:hidden;transform:translateY(-6px) scale(.98);transform-origin:top right;transition:opacity .16s,transform .16s,visibility .16s}",
        ".hbnav-pop.open{opacity:1;visibility:visible;transform:none}",
        ".hbnav-search .hbnav-pop{left:0;right:auto;width:100%}",
        ".hbnav-pop a,.hbnav-pop .hbnav-row{display:flex;align-items:center;gap:11px;padding:10px 11px;border-radius:12px;color:var(--hb-ink);" +
            "text-decoration:none;font-size:13px;font-weight:600}",
        ".hbnav-pop a:hover,.hbnav-pop a.sel{background:var(--hb-soft)}",
        ".hbnav-pop a svg{width:17px;height:17px;color:var(--hb-accent);flex-shrink:0}",
        ".hbnav-pop h6{margin:6px 11px 4px;font-size:10px;font-weight:800;letter-spacing:1.2px;text-transform:uppercase;color:var(--hb-mut)}",
        ".hbnav-pop .hbnav-row{display:block;font-weight:500;color:var(--hb-mut);font-size:12.5px;line-height:1.5}",
        ".hbnav-pop .hbnav-row b{color:var(--hb-ink);font-weight:700;display:block}",

        ".hbnav-wrap{position:relative}",
        ".hbnav-icon{position:relative;width:40px;height:40px;padding:0;margin:0;display:grid;place-items:center;border:1px solid var(--hb-line);" +
            "border-radius:50%;background:var(--hb-card);color:var(--hb-ink);cursor:pointer;transform:none;opacity:1;transition:background .2s}",
        ".hbnav-icon:hover{background:var(--hb-soft);transform:none;opacity:1}",
        ".hbnav-icon svg{width:18px;height:18px}",
        ".hbnav-dot{position:absolute;top:-3px;right:-3px;min-width:17px;height:17px;padding:0 4px;border-radius:9px;background:#e5484d;color:#fff;" +
            "font-size:10px;font-weight:800;display:none;align-items:center;justify-content:center;border:2px solid var(--hb-card)}",
        ".hbnav-dot.on{display:flex}",
        ".hbnav-new{display:inline-flex;align-items:center;gap:7px;height:40px;padding:0 16px 0 13px;margin:0;border:0;border-radius:999px;" +
            "background:var(--hb-mint);color:#04291b;font-size:13px;font-weight:800;cursor:pointer;transform:none;opacity:1;" +
            "box-shadow:0 6px 16px rgba(43,182,115,.32);transition:filter .2s}",
        ".hbnav-new:hover{filter:brightness(1.06);transform:none;opacity:1}",
        ".hbnav-new svg{width:16px;height:16px;stroke-width:2.8}",
        ".hbnav-user{display:flex;align-items:center;gap:9px;padding:4px 14px 4px 4px;border-radius:999px;border:1px solid var(--hb-line);" +
            "text-decoration:none;color:var(--hb-ink);background:var(--hb-card);transition:background .2s}",
        ".hbnav-user:hover{background:var(--hb-soft)}",
        ".hbnav-ava{width:32px;height:32px;border-radius:50%;display:grid;place-items:center;background:var(--hb-accent-soft);" +
            "color:var(--hb-accent);font-size:13px;font-weight:800}",
        ".hbnav-user small{display:block;font-size:10px;color:var(--hb-mut);line-height:1.2}",
        ".hbnav-user b{display:block;font-size:12.5px;font-weight:700;line-height:1.25;max-width:110px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}",
        ".hbnav-menu{display:none}",

        /* left icon rail */
        ".hbnav-rail{position:fixed;top:84px;left:12px;z-index:8900;width:56px;padding:8px;display:flex;flex-direction:column;align-items:center;gap:5px;" +
            "background:var(--hb-card);border:1px solid var(--hb-line);border-radius:28px;box-shadow:var(--hb-shadow);" +
            "max-height:calc(100vh - 96px);overflow:visible}",
        ".hbnav-theme{display:flex;flex-direction:column;gap:4px;padding:3px;margin-bottom:5px;border-radius:22px;background:var(--hb-soft)}",
        ".hbnav-theme button{width:36px;height:36px;padding:0;margin:0;display:grid;place-items:center;border:0;border-radius:50%;background:transparent;" +
            "color:var(--hb-mut);cursor:pointer;transform:none;opacity:1;transition:background .25s,color .25s}",
        ".hbnav-theme button.on{background:var(--hb-dark);color:var(--hb-card)}",
        ".hbnav-theme button svg{width:17px;height:17px}",
        ".hbnav-sep{width:26px;height:1px;background:var(--hb-line);margin:3px 0}",
        ".hbnav-ri{position:relative;width:42px;height:42px;display:grid;place-items:center;border-radius:15px;color:var(--hb-mut);text-decoration:none;" +
            "transition:background .2s,color .2s,transform .2s}",
        ".hbnav-ri svg{width:20px;height:20px}",
        ".hbnav-ri:hover{background:var(--hb-soft);color:var(--hb-ink)}",
        ".hbnav-ri.on{background:var(--hb-accent);color:#fff;box-shadow:0 6px 14px rgba(29,122,82,.32)}",
        "html.hb-dark .hbnav-ri.on{color:#062a1b}",
        ".hbnav-ri::after{content:attr(data-tip);position:absolute;left:calc(100% + 12px);top:50%;transform:translate(-4px,-50%);padding:6px 11px;" +
            "border-radius:999px;background:var(--hb-dark);color:var(--hb-card);font-size:12px;font-weight:600;white-space:nowrap;pointer-events:none;" +
            "opacity:0;transition:opacity .15s,transform .15s}",
        ".hbnav-ri:hover::after{opacity:1;transform:translate(0,-50%)}",
        ".hbnav-ri .hbnav-dot{top:2px;right:2px}",

        ".hbnav-overlay{display:none}",

        "@media (max-width:1400px){.hbnav-search kbd{display:none}.hbnav-search input{padding-right:12px}}",
        "@media (max-width:1300px){.hbnav-search{display:none}.hbnav-brand small{display:none}}",
        "@media (max-width:1140px){.hbnav-brand div{display:none}.hbnav-user div{display:none}.hbnav-user{padding:3px}" +
            ".hbnav-tab{padding:8px 9px;font-size:12.5px}.hbnav-new{padding:0 12px}.hbnav-new span{display:none}}",
        "@media (max-width:1010px){.hbnav-bar{gap:8px}.hbnav-tabs{margin-left:2px}.hbnav-tab{padding:8px 7px;font-size:12px}" +
            ".hbnav-lang button{padding:7px 9px}}",
        "@media (max-width:920px){" +
            "body{padding-left:12px !important}" +
            ".hbnav-tabs{display:none}" +
            ".hbnav-menu{display:grid}" +
            ".hbnav-rail{transform:translateX(-120%);transition:transform .25s ease;z-index:9300}" +
            ".hbnav-open .hbnav-rail{transform:none}" +
            ".hbnav-overlay{display:block;position:fixed;inset:0;z-index:9200;background:rgba(10,30,20,.4);opacity:0;visibility:hidden;transition:opacity .2s,visibility .2s}" +
            ".hbnav-open .hbnav-overlay{opacity:1;visibility:visible}" +
            ".hbnav-ri::after{display:none}}",
        "@media (max-width:520px){.hbnav-brand div{display:none}.hbnav-new span{display:none}.hbnav-new{padding:0 12px}}",

        /* tabs never push other items off the bar */
        ".hbnav-tabs{min-width:0;flex:0 0 auto;overflow-x:auto;scrollbar-width:none}",
        ".hbnav-tabs::-webkit-scrollbar{display:none}",

        "html.hb-dark body{background:var(--hb-bg) !important}"
    ].join("\n");

    /* ---- inner pages: same floating-card look as the Dashboard ---- */
    var pageCss = `
/* ===== MediMind inner-page design system (light + dark through --hb-* variables) ===== */
html body{font-family:Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',Arial,sans-serif !important;color:var(--hb-ink) !important;background:var(--hb-bg) !important;line-height:1.6}
html body .app{display:block !important;min-height:0 !important}
html body .main-content,html body .container,html body .page-container{width:100% !important;max-width:1180px !important;margin:6px auto 30px !important;padding:0 6px !important}
html body .disease-page,html body .symptom-page,html body .diagnosis-page,html body .activities-page{max-width:none !important;width:100% !important;padding:0 !important}
html body .page-topbar,html body .top-actions,html body .back-button,html body .back,html body .diagnosis-back,html body #backButton{display:none !important}
html body .diagnosis-top,html body .top-line{justify-content:flex-start !important;margin-bottom:10px !important}
html body .diagnosis-breadcrumb,html body .breadcrumb,html body .page-label{color:var(--hb-mut) !important;font-size:12px !important;letter-spacing:.2px}

/* ---------- headings & text ---------- */
html body h1,html body h2,html body h3,html body h4{color:var(--hb-ink);letter-spacing:-.4px}
html body p,html body li{color:var(--hb-ink2)}
html body strong,html body b{color:var(--hb-ink)}
html body label,html body .field-label{color:var(--hb-ink) !important;font-weight:700 !important;font-size:13.5px !important}
html body .page-heading h1{font-size:28px !important;letter-spacing:-.8px}
html body .page-heading p,html body .card-description,html body .diagnosis-description,html body .checker-description,html body .disease-description{color:var(--hb-mut) !important}

/* ---------- cards ---------- */
html body .card,html body .checker-card,html body .diagnosis-form-card,html body .content-card,html body .disease-library,html body .chat-card,html body .result-card{
    background:var(--hb-card) !important;border:1px solid var(--hb-line) !important;border-radius:26px !important;
    box-shadow:var(--hb-shadow) !important;color:var(--hb-ink);padding:30px;margin-bottom:22px}
html body .container>.card{background:transparent !important;border:0 !important;box-shadow:none !important;padding:0 !important}
html body .chat-card{padding:0 !important;min-height:calc(100vh - 140px) !important;overflow:hidden}

/* ---------- gradient hero banners ---------- */
html body .hero,html body .disease-hero,html body .symptom-hero,html body .welcome-section,html body .chat-card .header{
    position:relative;overflow:hidden;color:#fff !important;border:0 !important;border-radius:28px !important;padding:34px 38px !important;
    background:linear-gradient(118deg,var(--hb-hero-a) 0%,var(--hb-hero-b) 100%) !important;
    box-shadow:0 22px 44px -22px rgba(15,107,73,.65) !important;margin-bottom:24px}
html body .chat-card .header{border-radius:0 !important;box-shadow:none !important;margin:0}
html body .hero::before,html body .disease-hero::before,html body .symptom-hero::before,html body .welcome-section::before,html body .chat-card .header::before{
    content:"";position:absolute;right:-70px;top:-110px;width:320px;height:320px;border-radius:50%;background:rgba(255,255,255,.09);pointer-events:none}
html body .hero::after,html body .disease-hero::after,html body .symptom-hero::after,html body .welcome-section::after{
    content:"";position:absolute;right:120px;bottom:-150px;width:260px;height:260px;border-radius:50%;background:rgba(255,255,255,.06);pointer-events:none}
html body .hero>*,html body .disease-hero>*,html body .symptom-hero>*,html body .welcome-section>*{position:relative;z-index:1}
html body .hero h1,html body .hero h2,html body .hero p,html body .hero span,html body .hero small,html body .hero-text *,
html body .disease-hero *,html body .symptom-hero *,html body .welcome-section h1,html body .welcome-section h1 span,html body .welcome-section p,html body .welcome-section .tag,
html body .chat-card .header *{color:#fff !important}
html body .hero p,html body .disease-hero p,html body .symptom-hero p,html body .welcome-section p,html body .chat-card .header p{opacity:.92}
html body .hero h1,html body .disease-hero h1,html body .symptom-hero h1,html body .welcome-section h1{font-size:clamp(26px,3vw,34px) !important;letter-spacing:-1px !important;margin:10px 0 !important}
html body .hero .eyebrow,html body .disease-hero .eyebrow,html body .symptom-hero .eyebrow,html body .welcome-section .tag{
    display:inline-block;padding:6px 13px;border-radius:999px;background:rgba(255,255,255,.18) !important;font-size:11px !important;font-weight:800 !important;letter-spacing:1.3px !important}
html body .welcome-section .primary-button{background:#fff !important;color:var(--hb-hero-a) !important;box-shadow:0 10px 22px -8px rgba(0,0,0,.35) !important}
html body .welcome-section .primary-button *{color:var(--hb-hero-a) !important}
html body .art-circle{background:rgba(255,255,255,.14) !important;border:12px solid rgba(255,255,255,.18) !important}
html body .avatar{background:rgba(255,255,255,.18) !important;border:6px solid rgba(255,255,255,.28) !important;color:#fff !important}
html body .assistant-status{background:rgba(255,255,255,.16) !important;border-color:rgba(255,255,255,.28) !important}
html body .status-dot{background:#a8f0c5 !important}

/* ---------- eyebrow / chips ---------- */
html body .eyebrow{color:var(--hb-accent);background:var(--hb-accent-soft)}
html body .disease-count,html body .selected-tag,html body .record-date,html body .appointment-date,html body .matched-label{
    background:var(--hb-accent-soft) !important;color:var(--hb-accent) !important;border:1px solid transparent !important}
html body .selected-tag{border-color:var(--hb-line) !important}

/* ---------- section headings ---------- */
html body .section-heading{margin:34px 0 18px !important;display:flex;align-items:center;gap:12px}
html body .section-heading h2,html body .card-heading h2,html body .disease-library-header h2,html body .checker-header h2,html body .diagnosis-form-header h2{color:var(--hb-ink) !important;font-size:20px !important}
html body .section-icon{background:var(--hb-accent-soft) !important;color:var(--hb-accent) !important;border-radius:14px !important}
html body .card-heading{margin-bottom:6px}

/* ---------- forms ---------- */
html body input:not([type=range]):not([type=checkbox]):not([type=radio]),html body select,html body textarea{
    background:var(--hb-soft) !important;border:1px solid var(--hb-line) !important;border-radius:14px !important;color:var(--hb-ink) !important;
    font-family:inherit;font-size:14px;transition:border-color .2s,box-shadow .2s,background .2s}
html body input:focus,html body select:focus,html body textarea:focus{outline:none !important;border-color:var(--hb-accent) !important;box-shadow:0 0 0 4px var(--hb-accent-soft) !important;background:var(--hb-card) !important}
html body input::placeholder,html body textarea::placeholder{color:var(--hb-mut) !important;opacity:1}
html body input[type=range],html body input[type=checkbox],html body input[type=radio]{accent-color:var(--hb-accent)}
html body .pain-panel,html body .selected-area{background:var(--hb-soft) !important;border:1px solid var(--hb-line) !important;border-radius:20px !important;box-shadow:none !important}
html body .selected-area{background:transparent !important;border:0 !important;border-top:1px solid var(--hb-line) !important;border-radius:0 !important}
html body .form-panel{padding:26px !important}
html body .pain-panel h3,html body .pain-panel p,html body #painLevel{color:var(--hb-ink) !important}
html body .pain-scale{color:var(--hb-mut) !important}
html body .pain-number,html body #painValue{color:var(--hb-accent) !important}
html body .pain-result,html body #painResult,html body .result-message{border-radius:14px !important;color:var(--hb-ink) !important}
html body #painAdvice,html body .pain-disclaimer{color:var(--hb-mut) !important}

/* ---------- buttons ---------- */
html body .form-actions button:not(.cancel-button),html body .review-button,html body .primary-button,html body #analyzeButton,html body #sendButton,html body .save{
    background:linear-gradient(120deg,var(--hb-accent),var(--hb-btn2)) !important;color:var(--hb-btn-ink) !important;border:0 !important;
    border-radius:999px !important;font-weight:800 !important;padding:13px 26px !important;box-shadow:0 12px 24px -12px var(--hb-accent) !important;
    transition:transform .15s,filter .2s}
html body .form-actions button:not(.cancel-button):hover,html body .review-button:hover,html body .primary-button:hover,html body #analyzeButton:hover,html body #sendButton:hover,html body .save:hover{filter:brightness(1.07);transform:translateY(-2px)}
html body .cancel-button,html body .edit,html body .light-button,html body .language-select,html body .language-button{background:var(--hb-soft) !important;color:var(--hb-ink) !important;border:1px solid var(--hb-line) !important;border-radius:999px !important}
html body .delete-button,html body .reset,html body .clear-activities{background:var(--hb-danger-bg) !important;color:var(--hb-danger-ink) !important;border:0 !important;border-radius:999px !important}
html body .record-actions{border-top:1px solid var(--hb-line) !important}
html body .record-actions button{border-radius:999px !important}
html body .record-actions button:not(.delete-button){background:var(--hb-accent-soft) !important;color:var(--hb-accent) !important}

/* ---------- list items ---------- */
html body .history-item,html body .appointment-item,html body .disease-card,html body .result-item{
    background:var(--hb-soft) !important;border:1px solid var(--hb-line) !important;border-radius:20px !important;box-shadow:none !important;color:var(--hb-ink);transition:transform .2s,border-color .2s,box-shadow .2s}
html body .history-item:hover,html body .appointment-item:hover,html body .disease-card:hover,html body .result-item:hover{border-color:var(--hb-accent) !important;transform:translateY(-2px);box-shadow:var(--hb-shadow) !important}
html body .record-header h3,html body .appointment-header h3,html body .result-item h3{color:var(--hb-accent) !important}
html body .record-detail,html body .detail,html body .disease-details p,html body .result-item p,html body .result-item li{color:var(--hb-ink2) !important}
html body .record-detail strong,html body .detail strong,html body .result-item h4{color:var(--hb-ink) !important}
html body .empty-state,html body .disease-empty,html body .activity-empty{background:var(--hb-soft) !important;border:1px dashed var(--hb-line) !important;border-radius:20px !important;color:var(--hb-mut) !important}
html body .activity-empty strong{color:var(--hb-ink) !important}

/* ---------- diseases ---------- */
html body .disease-card summary{color:var(--hb-ink) !important;font-weight:700}
html body .disease-card summary::after{color:var(--hb-accent) !important}
html body .disease-card[open]{border-color:var(--hb-accent) !important}
html body .disease-card[open] summary{background:var(--hb-accent-soft) !important;color:var(--hb-accent) !important}
html body .disease-details{border-top:1px solid var(--hb-line) !important}
html body .disease-details h4{color:var(--hb-accent) !important}

/* ---------- symptoms ---------- */
html body .symptom-option{background:var(--hb-soft) !important;border:1px solid var(--hb-line) !important;color:var(--hb-ink2) !important;border-radius:14px !important}
html body .symptom-option:hover{border-color:var(--hb-accent) !important;background:var(--hb-accent-soft) !important}
html body .symptom-option:has(input:checked){background:var(--hb-accent-soft) !important;border-color:var(--hb-accent) !important;color:var(--hb-accent) !important}

/* ---------- diagnosis result ---------- */
html body #result{background:var(--hb-soft) !important;border:1px solid var(--hb-line) !important;border-radius:22px !important}
html body #resultTitle{color:var(--hb-ink) !important}
html body .result-item{background:var(--hb-card) !important}
html body #loadingMessage{background:var(--hb-accent-soft) !important;color:var(--hb-accent) !important;border-radius:14px !important}
html body #resultNotice{background:var(--hb-warn-bg) !important;border:1px solid var(--hb-warn-line) !important;color:var(--hb-warn-ink) !important;border-radius:14px !important}


html body .form-panel{background:var(--hb-card) !important;border:1px solid var(--hb-line) !important;border-radius:24px !important;box-shadow:var(--hb-shadow) !important}
html body .container .history-item,html body .container .appointment-item{background:var(--hb-card) !important}
html body .checker-card h3,html body .checker-card h2{color:var(--hb-ink) !important}
html body .message.bot:first-child{white-space:normal !important}
html body .history-item,html body .appointment-item{display:flex;flex-direction:column}
html body .record-header,html body .appointment-header{order:-1}
html body .topbar{margin:6px 4px 18px !important}
html body .topbar h2{color:var(--hb-ink) !important;font-size:28px !important;letter-spacing:-.8px}
html body .topbar p,html body .topbar span{color:var(--hb-mut) !important}

/* ---------- notices ---------- */
html body .health-notice,html body .diagnosis-notice{background:var(--hb-warn-bg) !important;border:1px solid var(--hb-warn-line) !important;border-left:4px solid var(--hb-warn-ink) !important;border-radius:18px !important;box-shadow:none !important}
html body .health-notice h3,html body .diagnosis-notice h3,html body .health-notice p,html body .diagnosis-notice p,html body .diagnosis-notice-icon{color:var(--hb-warn-ink) !important}
html body .notice{background:var(--hb-soft) !important;border:1px solid var(--hb-line) !important;color:var(--hb-mut) !important;border-radius:18px !important}
html body .chat-card .notice{border-radius:0 !important;border-width:1px 0 0 !important}
html body .profile-notice,html body .card+.notice{background:var(--hb-warn-bg) !important;border-color:var(--hb-warn-line) !important;color:var(--hb-warn-ink) !important}
html body .notice-icon{color:var(--hb-accent) !important}

/* ---------- chat ---------- */
html body #messages{background:var(--hb-bg) !important}
html body .message.bot,html body .bot{background:var(--hb-card) !important;color:var(--hb-ink) !important;border:1px solid var(--hb-line) !important}
html body .message.user,html body .user{background:linear-gradient(120deg,var(--hb-accent),var(--hb-btn2)) !important;color:var(--hb-btn-ink) !important;border:0 !important}
html body .input-section{background:var(--hb-card) !important;border-top:1px solid var(--hb-line) !important}
html body .input-area{background:var(--hb-soft) !important;border:1px solid var(--hb-line) !important;border-radius:999px !important;padding:6px 6px 6px 14px !important}
html body .input-area input{background:transparent !important;border:0 !important;box-shadow:none !important;border-radius:0 !important}
html body .input-hint{color:var(--hb-mut) !important}
html body #messages::-webkit-scrollbar-thumb{background:var(--hb-line) !important}

/* ---------- activities (shared with dashboard) ---------- */
html body .activity-item{background:transparent !important;border:0 !important;border-bottom:1px solid var(--hb-line) !important;border-radius:0 !important;box-shadow:none !important;transform:none !important}
html body .activity-content strong{color:var(--hb-ink) !important}
html body .activity-content small,html body .activity-content .activity-time,html body .activities-count,html body .activity-day{color:var(--hb-mut) !important}
html body .activity-icon,html body .activity-icon.act-default{background:var(--hb-accent-soft) !important;color:var(--hb-accent) !important}
html body .activity-icon.act-created{background:var(--hb-accent-soft) !important;color:var(--hb-accent) !important}
html body .activity-icon.act-updated{background:rgba(79,127,217,.16) !important;color:#5b8ee8 !important}
html body .activity-icon.act-deleted{background:var(--hb-danger-bg) !important;color:var(--hb-danger-ink) !important}
html body .activity-icon.act-assessed{background:rgba(134,98,204,.18) !important;color:#9f7fe6 !important}
html body .filter-chip,html body .view-all-link{background:var(--hb-soft) !important;border:1px solid var(--hb-line) !important;color:var(--hb-ink2) !important;border-radius:999px !important}
html body .filter-chip:hover{border-color:var(--hb-accent) !important;color:var(--hb-accent) !important}
html body .filter-chip.active{background:var(--hb-accent) !important;color:var(--hb-btn-ink) !important;border-color:transparent !important}

/* ---------- footer ---------- */
html body .main-footer,html body .footer{max-width:1180px;margin:18px auto 0 !important;color:var(--hb-mut) !important}
html body .main-footer span{color:var(--hb-mut) !important}

/* ---------- dark mode: pastel colours that pages set directly in JS ---------- */
html.hb-dark [style*="e9f5e2"],html.hb-dark [style*="233, 245, 226"]{background:rgba(60,207,145,.15) !important;color:var(--hb-ink) !important}
html.hb-dark [style*="fff3cd"],html.hb-dark [style*="255, 243, 205"]{background:rgba(245,185,66,.15) !important;color:var(--hb-ink) !important}
html.hb-dark [style*="f8d7da"],html.hb-dark [style*="248, 215, 218"]{background:rgba(229,72,77,.18) !important;color:var(--hb-ink) !important}

@media (max-width:820px){
    html body  .main-content,html body .container,html body .page-container{padding:0 !important}
    html body .card,html body .checker-card,html body .diagnosis-form-card,html body .content-card,html body .disease-library{padding:22px 18px}
    html body .hero,html body .disease-hero,html body .symptom-hero,html body .welcome-section{padding:26px 22px !important;border-radius:22px !important}
}
`;

    var style = document.createElement("style");
    style.id = "hbnav-style";
    style.textContent = css + (IS_HOME ? "" : "\n" + pageCss);
    document.head.appendChild(style);

    /* ---- helpers ---- */
    function readJSON(key, fallback) {
        try {
            var v = JSON.parse(localStorage.getItem(key) || "null");
            return v == null ? fallback : v;
        } catch (e) { return fallback; }
    }

    function parseDate(v) {
        if (!v) return null;
        var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(v));
        var d = m ? new Date(+m[1], +m[2] - 1, +m[3]) : new Date(v);
        return isNaN(d.getTime()) ? null : d;
    }

    function upcoming() {
        var list = readJSON("healthBridgeAppointments", []);
        if (!Array.isArray(list)) return [];
        var now = Date.now();
        return list.map(function (a) {
            var d = parseDate(a.date);
            if (d && a.time && /^\d{1,2}:\d{2}/.test(a.time)) {
                var hm = a.time.split(":");
                d.setHours(+hm[0], +hm[1], 0, 0);
            } else if (d) {
                d.setHours(23, 59, 0, 0);
            }
            return { a: a, t: d ? d.getTime() : 0 };
        }).filter(function (x) { return x.t >= now; })
          .sort(function (x, y) { return x.t - y.t; });
    }

    function greeting() {
        var h = new Date().getHours();
        return tr(h < 12 ? "Good morning" : h < 18 ? "Good afternoon" : "Good evening");
    }

    function esc(s) {
        return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
            return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
        });
    }

    /* ---- build ---- */
    function build() {
        if (document.querySelector(".hbnav-bar")) return;

        var profile = readJSON("healthBridgeProfile", {}) || {};
        var account = readJSON("healthBridgeUser", {}) || {};
        var name = (profile.name || account.name || "").trim();
        var firstName = name ? name.split(/\s+/)[0] : tr("My Account");
        var initial = name ? name.charAt(0).toUpperCase() : "P";

        /* top bar */
        var tabs = LINKS.filter(function (l) { return l.tab; }).map(function (l) {
            return '<a class="hbnav-tab' + (l.href === FILE ? " on" : "") + '" href="' + l.href + '">' + tr(l.tab) + '</a>';
        }).join("");

        var bar = document.createElement("header");
        bar.className = "hbnav-bar";
        bar.innerHTML =
            '<button type="button" class="hbnav-icon hbnav-menu" id="hbnavMenu" aria-label="Open menu">' + IC.menu + '</button>' +
            '<a class="hbnav-brand" href="index.html"><span class="hbnav-mark">' + I('<path d="M12 5v14M5 12h14"/>') +
                '</span><div><b>MediMind</b><small>' + tr("AI health companion") + '</small></div></a>' +
            '<nav class="hbnav-tabs" aria-label="Primary">' + tabs + '</nav>' +
            '<div class="hbnav-gap"></div>' +
            '<div class="hbnav-lang" role="group" aria-label="Language">' +
                '<button type="button" data-l="en" class="' + (curLang() === "en" ? "on" : "") + '">EN</button>' +
                '<button type="button" data-l="bn" class="' + (curLang() === "bn" ? "on" : "") + '">বাং</button></div>' +
            '<div class="hbnav-search">' + IC.search +
                '<input id="hbnavQ" type="search" placeholder="' + tr("Search pages") + '" autocomplete="off" aria-label="' + tr("Search pages") + '"><kbd>⌘K</kbd>' +
                '<div class="hbnav-pop" id="hbnavQPop"></div></div>' +
            '<div class="hbnav-wrap"><button type="button" class="hbnav-icon" id="hbnavBell" aria-label="Notifications">' + IC.bell +
                '<span class="hbnav-dot" id="hbnavBellDot"></span></button><div class="hbnav-pop" id="hbnavBellPop"></div></div>' +
            '<div class="hbnav-wrap"><button type="button" class="hbnav-new" id="hbnavNew">' + IC.plus + '<span>' + tr("New") + '</span></button>' +
                '<div class="hbnav-pop" id="hbnavNewPop">' +
                    '<h6>' + tr("Create") + '</h6>' +
                    '<a href="diagnosis.html">' + IC.pulse + tr('New AI diagnosis') + '</a>' +
                    '<a href="history.html">' + IC.clock + tr('Add medical record') + '</a>' +
                    '<a href="appointments.html">' + IC.cal + tr('Book appointment') + '</a>' +
                    '<a href="chatbot.html">' + IC.chat + tr('Ask the assistant') + '</a>' +
                '</div></div>' +
            '<a class="hbnav-user" href="profile.html"><span class="hbnav-ava">' + esc(initial) + '</span>' +
                '<div><small>' + greeting() + '</small><b>' + esc(firstName) + '</b></div></a>' +
            '<button type="button" class="hbnav-icon" id="hbnavLogout" aria-label="' + tr("Log out") + '" title="' + tr("Log out") + '">' + IC.logout + '</button>';

        /* rail */
        var rail = document.createElement("nav");
        rail.className = "hbnav-rail";
        rail.setAttribute("aria-label", "Main menu");

        var railHtml = "";
        {
            var dark = document.documentElement.classList.contains("hb-dark");
            railHtml +=
                '<div class="hbnav-theme" role="group" aria-label="Theme">' +
                    '<button type="button" data-theme="light" class="' + (dark ? "" : "on") + '" aria-label="Light mode">' + IC.sun + '</button>' +
                    '<button type="button" data-theme="dark" class="' + (dark ? "on" : "") + '" aria-label="Dark mode">' + IC.moon + '</button>' +
                '</div><div class="hbnav-sep"></div>';
        }
        LINKS.forEach(function (l, i) {
            railHtml += '<a class="hbnav-ri' + (l.href === FILE ? " on" : "") + '" href="' + l.href + '" data-tip="' + tr(l.label) + '" aria-label="' + tr(l.label) + '">' +
                IC[l.icon] + (l.href === "appointments.html" ? '<span class="hbnav-dot" id="hbnavApptDot"></span>' : "") + '</a>';
            if (i === 4) railHtml += '<div class="hbnav-sep"></div>';
        });
        rail.innerHTML = railHtml;

        bar.querySelector("#hbnavLogout").addEventListener("click", function () {
            try {
                fetch(API_BASE + "/api/logout", { method: "POST", headers: { Authorization: "Bearer " + TOKEN } })
                    .catch(function () {});
                localStorage.removeItem("healthBridgeToken");
                localStorage.removeItem("healthBridgeUser");
            } catch (e) {}
            window.location.replace("landing.html");
        });

        bar.querySelector(".hbnav-lang").addEventListener("click", function (e) {
            var b = e.target.closest("button[data-l]");
            if (!b || b.getAttribute("data-l") === curLang()) return;
            try { localStorage.setItem(LANG_KEY, b.getAttribute("data-l")); } catch (err) {}
            window.location.reload();
        });

        var overlay = document.createElement("div");
        overlay.className = "hbnav-overlay";

        document.body.appendChild(bar);
        document.body.appendChild(rail);
        document.body.appendChild(overlay);

        /* ---- notifications (real upcoming appointments) ---- */
        var bellPop = bar.querySelector("#hbnavBellPop");
        var bellDot = bar.querySelector("#hbnavBellDot");
        var apptDot = rail.querySelector("#hbnavApptDot");

        function refreshBell() {
            var up = upcoming();
            var week = up.filter(function (x) { return x.t - Date.now() < 7 * 864e5; });
            [bellDot, apptDot].forEach(function (dot) {
                if (!dot) return;
                dot.textContent = String(week.length);
                dot.classList.toggle("on", week.length > 0);
            });

            var html = '<h6>' + tr('Upcoming appointments') + '</h6>';
            if (!up.length) {
                html += '<div class="hbnav-row"><b>' + tr('You are all caught up') + '</b>' + tr('No upcoming appointments. Book one from the New menu.') + '</div>';
            } else {
                up.slice(0, 3).forEach(function (x) {
                    var when = new Date(x.t).toLocaleDateString(locale(), { weekday: "short", day: "numeric", month: "short" });
                    html += '<a href="appointments.html">' + IC.cal + '<span><b style="display:block">' + esc(x.a.doctor || tr("Appointment")) +
                        '</b><span style="font-weight:500;color:var(--hb-mut);font-size:12px">' + when + (x.a.time ? " · " + esc(x.a.time) : "") + '</span></span></a>';
                });
            }
            bellPop.innerHTML = html;
        }
        refreshBell();
        window.addEventListener("storage", refreshBell);
        window.addEventListener("pageshow", refreshBell);

        /* ---- popovers ---- */
        var pops = [
            { btn: bar.querySelector("#hbnavBell"), pop: bellPop },
            { btn: bar.querySelector("#hbnavNew"), pop: bar.querySelector("#hbnavNewPop") }
        ];
        function closePops(except) {
            pops.forEach(function (p) { if (p.pop !== except) p.pop.classList.remove("open"); });
        }
        pops.forEach(function (p) {
            p.btn.addEventListener("click", function (e) {
                e.stopPropagation();
                closePops(p.pop);
                p.pop.classList.toggle("open");
            });
        });
        document.addEventListener("click", function (e) {
            if (!e.target.closest(".hbnav-pop")) closePops();
            if (!e.target.closest(".hbnav-search")) qPop.classList.remove("open");
        });

        /* ---- search ---- */
        var q = bar.querySelector("#hbnavQ");
        var qPop = bar.querySelector("#hbnavQPop");

        function drawSearch() {
            var term = q.value.trim().toLowerCase();
            var found = LINKS.filter(function (l) {
                return !term || (l.label + " " + l.kw).toLowerCase().indexOf(term) !== -1;
            });
            qPop.innerHTML = found.length
                ? found.map(function (l, i) {
                    return '<a href="' + l.href + '" class="' + (i === 0 ? "sel" : "") + '">' + IC[l.icon] + tr(l.label) + '</a>';
                }).join("")
                : '<div class="hbnav-row">' + tr("No page matches") + ' “' + esc(q.value) + '”.</div>';
            qPop.classList.add("open");
        }
        q.addEventListener("focus", drawSearch);
        q.addEventListener("input", drawSearch);
        q.addEventListener("keydown", function (e) {
            if (e.key === "Enter") {
                var first = qPop.querySelector("a");
                if (first) window.location.href = first.getAttribute("href");
            }
            if (e.key === "Escape") { q.blur(); qPop.classList.remove("open"); }
        });
        document.addEventListener("keydown", function (e) {
            var typing = /input|textarea|select/i.test((e.target.tagName || ""));
            if ((e.key === "k" && (e.metaKey || e.ctrlKey)) || (e.key === "/" && !typing)) {
                e.preventDefault();
                if (q.offsetParent) q.focus();
            }
        });

        /* ---- mobile rail ---- */
        function setOpen(open) {
            document.body.classList.toggle("hbnav-open", open);
        }
        bar.querySelector("#hbnavMenu").addEventListener("click", function () {
            setOpen(!document.body.classList.contains("hbnav-open"));
        });
        overlay.addEventListener("click", function () { setOpen(false); });
        document.addEventListener("keydown", function (e) { if (e.key === "Escape") setOpen(false); });

        /* ---- theme toggle with circular reveal ---- */
        var themeBox = rail.querySelector(".hbnav-theme");
        if (themeBox) {
            themeBox.addEventListener("click", function (e) {
                var btn = e.target.closest("button[data-theme]");
                if (!btn) return;
                var wantDark = btn.getAttribute("data-theme") === "dark";
                var root = document.documentElement;
                if (root.classList.contains("hb-dark") === wantDark) return;

                function apply() {
                    root.classList.toggle("hb-dark", wantDark);
                    themeBox.querySelectorAll("button").forEach(function (b) {
                        b.classList.toggle("on", (b.getAttribute("data-theme") === "dark") === wantDark);
                    });
                    try { localStorage.setItem(THEME_KEY, wantDark ? "dark" : "light"); } catch (err) {}
                    window.dispatchEvent(new Event("hb-theme"));
                }

                var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
                if (!document.startViewTransition || reduce) { apply(); return; }

                var r = btn.getBoundingClientRect();
                var x = r.left + r.width / 2, y = r.top + r.height / 2;
                var radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
                var t = document.startViewTransition(apply);
                t.ready.then(function () {
                    document.documentElement.animate(
                        { clipPath: ["circle(0px at " + x + "px " + y + "px)", "circle(" + radius + "px at " + x + "px " + y + "px)"] },
                        { duration: 650, easing: "ease-in-out", pseudoElement: "::view-transition-new(root)" }
                    );
                }).catch(function () {});
            });
        }
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", build);
    } else {
        build();
    }
})();


/* ===== MediMind floating chat widget (robot button + popup chat) ===== */
(function () {
    "use strict";

    var API_URL = "https://shiny-bush-87f0.jihad31623.workers.dev/api/chat";
    var STORE_KEY = "healthBridgeChatWidget";
    var TIP_KEY = "healthBridgeChatTipShown";

    var file = (window.location.pathname.split("/").pop() || "index.html").toLowerCase();
    if (file === "chatbot.html") return; // full chat page already open
    try { if (!localStorage.getItem("healthBridgeToken")) return; } catch (e) { return; } // not logged in: page is redirecting

    var ROBOT_SVG =
        '<svg viewBox="0 0 64 64" width="{S}" height="{S}" aria-hidden="true">' +
        /* stethoscope + coat collar */
        '<path d="M20 49 L32 56 L44 49 L44 58 L20 58 Z" fill="#e7f5ed" stroke="#0a9b70" stroke-width="1.5" stroke-linejoin="round"/>' +
        '<path d="M25 47 Q25 57 32 57 Q39 57 39 47" stroke="#2f4f43" stroke-width="2" fill="none" stroke-linecap="round"/>' +
        '<circle cx="32" cy="57" r="2.6" fill="#f5b942" stroke="#2f4f43" stroke-width="1.2"/>' +
        /* ears */
        '<rect x="7.5" y="27" width="5.5" height="11" rx="2.7" fill="#0a9b70"/>' +
        '<rect x="51" y="27" width="5.5" height="11" rx="2.7" fill="#0a9b70"/>' +
        /* head + face screen */
        '<rect x="12" y="15" width="40" height="32" rx="13" fill="#0a9b70"/>' +
        '<rect x="16.5" y="20" width="31" height="22.5" rx="9" fill="#0b2f25"/>' +
        /* doctor cap with medical cross */
        '<path d="M17 17 Q17 6 32 6 Q47 6 47 17 Z" fill="#ffffff" stroke="#0a9b70" stroke-width="1.8" stroke-linejoin="round"/>' +
        '<rect x="30.4" y="7.6" width="3.2" height="8.2" rx="0.8" fill="#0a9b70"/>' +
        '<rect x="27.8" y="10.1" width="8.4" height="3.2" rx="0.8" fill="#0a9b70"/>' +
        /* eyes */
        '<ellipse class="hbbot-eye" cx="25.5" cy="28" rx="3.4" ry="4" fill="#7dffc6"/>' +
        '<ellipse class="hbbot-eye" cx="38.5" cy="28" rx="3.4" ry="4" fill="#7dffc6"/>' +
        /* heartbeat line */
        '<path d="M21 37.2 H26.5 L28.5 33.6 L31.2 40 L33.6 35 L35.2 37.2 H43" stroke="#7dffc6" stroke-width="1.7" ' +
            'fill="none" stroke-linecap="round" stroke-linejoin="round"/>' +
        '</svg>';

    function robot(size) { return ROBOT_SVG.replace(/\{S\}/g, size); }

    var css = [
        ".hbbot-root{font-family:Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',Arial,sans-serif}",

        /* floating robot button */
        ".hbbot-fab{position:fixed;right:22px;bottom:22px;width:66px;height:66px;padding:0;margin:0;" +
            "border-radius:50%;border:3px solid #1fa97a;background:#fff;cursor:pointer;z-index:8000;" +
            "display:flex;align-items:center;justify-content:center;" +
            "box-shadow:0 8px 22px rgba(8,127,91,.35);transition:box-shadow .2s;" +
            "animation:hbbot-float 3.2s ease-in-out infinite;transform:none;opacity:1}",
        ".hbbot-fab:hover{background:#fff;box-shadow:0 10px 28px rgba(8,127,91,.5);transform:none;opacity:1}",
        ".hbbot-fab::before,.hbbot-fab::after{content:'';position:absolute;inset:-3px;border-radius:50%;" +
            "border:2px solid rgba(31,169,122,.55);pointer-events:none;animation:hbbot-ping 2.4s ease-out infinite}",
        ".hbbot-fab::after{animation-delay:1.2s}",
        ".hbbot-eye{transform-box:fill-box;transform-origin:center;animation:hbbot-blink 3.6s infinite}",
        "@keyframes hbbot-float{0%,100%{transform:translateY(0)}50%{transform:translateY(-6px)}}",
        "@keyframes hbbot-ping{0%{transform:scale(1);opacity:.75}100%{transform:scale(1.75);opacity:0}}",
        "@keyframes hbbot-blink{0%,90%,100%{transform:scaleY(1)}94%{transform:scaleY(.1)}}",
        ".hbbot-is-open .hbbot-fab{animation:none}",
        ".hbbot-is-open .hbbot-fab::before,.hbbot-is-open .hbbot-fab::after{display:none}",

        /* hint bubble */
        ".hbbot-tip{position:fixed;right:100px;bottom:36px;max-width:210px;padding:10px 14px;z-index:8000;" +
            "background:#fff;color:#20372c;font-size:13px;font-weight:600;line-height:1.4;border:1px solid #e4eee8;" +
            "border-radius:12px 12px 4px 12px;box-shadow:0 8px 24px rgba(24,65,45,.16);cursor:pointer;" +
            "opacity:0;visibility:hidden;transform:translateX(8px);transition:opacity .3s,transform .3s,visibility .3s}",
        ".hbbot-tip.hbbot-show{opacity:1;visibility:visible;transform:none}",
        ".hbbot-is-open .hbbot-tip{display:none}",

        /* popup window */
        ".hbbot-win{position:fixed;right:22px;bottom:100px;width:380px;max-width:calc(100vw - 24px);" +
            "height:540px;max-height:calc(100vh - 170px);z-index:8100;display:flex;flex-direction:column;" +
            "background:#fff;border:1px solid #e4eee8;border-radius:18px;overflow:hidden;" +
            "box-shadow:0 18px 50px rgba(15,60,40,.28);transform-origin:bottom right;" +
            "opacity:0;visibility:hidden;transform:translateY(16px) scale(.97);" +
            "transition:opacity .22s,transform .22s,visibility .22s}",
        ".hbbot-is-open .hbbot-win{opacity:1;visibility:visible;transform:none}",

        ".hbbot-head{display:flex;align-items:center;gap:11px;padding:14px 14px 14px 16px;color:#fff;" +
            "background:linear-gradient(115deg,#087f5b,#0a9b70)}",
        ".hbbot-head-ico{width:40px;height:40px;border-radius:50%;background:#fff;display:flex;" +
            "align-items:center;justify-content:center;flex-shrink:0}",
        ".hbbot-head-text{flex:1;min-width:0}",
        ".hbbot-head-text strong{display:block;font-size:15px;font-weight:800;letter-spacing:-.2px}",
        ".hbbot-head-text span{display:flex;align-items:center;gap:6px;font-size:11px;color:#d9f5e8}",
        ".hbbot-dot{width:7px;height:7px;border-radius:50%;background:#a8f0c5}",
        ".hbbot-iconbtn{width:32px;height:32px;padding:0;margin:0;border:0;border-radius:9px;cursor:pointer;" +
            "background:rgba(255,255,255,.16);color:#fff;display:flex;align-items:center;justify-content:center;" +
            "transform:none;opacity:1;transition:background .2s}",
        ".hbbot-iconbtn:hover{background:rgba(255,255,255,.3);transform:none;opacity:1}",

        ".hbbot-msgs{flex:1;overflow-y:auto;padding:16px;background:#fcfefd;scroll-behavior:smooth}",
        ".hbbot-msg{max-width:86%;width:fit-content;padding:11px 14px;margin-bottom:12px;border-radius:14px;" +
            "font-size:13px;line-height:1.65;white-space:pre-wrap;overflow-wrap:anywhere}",
        ".hbbot-msg.bot{background:#f0f6f2;color:#30483a;border:1px solid #e5eee8;border-bottom-left-radius:4px;margin-right:auto}",
        ".hbbot-msg.user{background:#087f5b;color:#fff;border-bottom-right-radius:4px;margin-left:auto}",
        ".hbbot-chips{display:flex;flex-wrap:wrap;gap:7px;margin:2px 0 8px}",
        ".hbbot-chip{padding:8px 12px;margin:0;border:1px solid #cfe7d9;border-radius:20px;background:#fff;" +
            "color:#087f5b;font-size:12px;font-weight:600;cursor:pointer;transform:none;opacity:1;transition:background .2s}",
        ".hbbot-chip:hover{background:#e7f5ed;transform:none;opacity:1;color:#087f5b}",

        ".hbbot-form{display:flex;align-items:center;gap:8px;padding:10px 12px;border-top:1px solid #e4eee8;background:#fff}",
        ".hbbot-input{flex:1;min-width:0;padding:11px 13px;margin:0;border:1px solid #dfeae3;border-radius:11px;" +
            "background:#f7faf8;color:#20372c;font-size:13px;outline:none;font-family:inherit;width:auto}",
        ".hbbot-input:focus{border-color:#70bd97;box-shadow:0 0 0 3px rgba(8,127,91,.08);background:#f7faf8}",
        ".hbbot-send{width:42px;height:42px;padding:0;margin:0;border:0;border-radius:11px;background:#087f5b;" +
            "color:#fff;cursor:pointer;display:flex;align-items:center;justify-content:center;flex-shrink:0;" +
            "transform:none;opacity:1;transition:background .2s}",
        ".hbbot-send:hover{background:#066447;transform:none;opacity:1}",
        ".hbbot-send:disabled{opacity:.55;cursor:not-allowed}",
        ".hbbot-foot{padding:0 14px 10px;background:#fff;font-size:10.5px;color:#93a198;text-align:center}",

        "@media (max-width:520px){" +
            ".hbbot-fab{right:14px;bottom:14px;width:60px;height:60px}" +
            ".hbbot-tip{right:84px;bottom:26px}" +
            ".hbbot-win{right:8px;left:8px;width:auto;max-width:none;bottom:84px;height:calc(100vh - 150px);max-height:none}" +
        "}",
        "@media (prefers-reduced-motion:reduce){" +
            ".hbbot-fab,.hbbot-fab::before,.hbbot-fab::after,.hbbot-eye{animation:none !important}" +
        "}"
    ].join("\n");

    var style = document.createElement("style");
    style.id = "hbbot-style";
    style.textContent = css;
    document.head.appendChild(style);

    /* ---- conversation memory (kept while the tab is open, across pages) ---- */
    var history = [];
    try {
        var saved = JSON.parse(sessionStorage.getItem(STORE_KEY) || "[]");
        if (Array.isArray(saved)) history = saved;
    } catch (e) { history = []; }

    function persist() {
        try { sessionStorage.setItem(STORE_KEY, JSON.stringify(history.slice(-40))); } catch (e) {}
    }

    function build() {
        if (document.querySelector(".hbbot-root")) return;

        var root = document.createElement("div");
        root.className = "hbbot-root";

        root.innerHTML =
            '<button type="button" class="hbbot-fab" aria-label="Open AI chat assistant" aria-expanded="false">' +
                robot(42) + '</button>' +
            '<div class="hbbot-tip" role="status">👋 Ask MediMind AI<br>প্রশ্ন করুন!</div>' +
            '<section class="hbbot-win" role="dialog" aria-label="MediMind AI chat">' +
                '<div class="hbbot-head">' +
                    '<div class="hbbot-head-ico">' + robot(30) + '</div>' +
                    '<div class="hbbot-head-text"><strong>MediMind AI</strong>' +
                        '<span><i class="hbbot-dot"></i>AI Assistant · Bangla / English</span></div>' +
                    '<button type="button" class="hbbot-iconbtn" data-act="clear" aria-label="New chat" title="New chat">' +
                        '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" ' +
                        'stroke-linecap="round" stroke-linejoin="round"><polyline points="23 4 23 10 17 10"/>' +
                        '<path d="M20.5 15a9 9 0 1 1-2.1-9.4L23 10"/></svg></button>' +
                    '<button type="button" class="hbbot-iconbtn" data-act="close" aria-label="Close chat">' +
                        '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" ' +
                        'stroke-linecap="round"><line x1="6" y1="6" x2="18" y2="18"/><line x1="18" y1="6" x2="6" y2="18"/></svg></button>' +
                '</div>' +
                '<div class="hbbot-msgs"></div>' +
                '<form class="hbbot-form" autocomplete="off">' +
                    '<input class="hbbot-input" type="text" placeholder="Write your health question..." aria-label="Message">' +
                    '<button type="submit" class="hbbot-send" aria-label="Send">' +
                        '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" ' +
                        'stroke-linecap="round" stroke-linejoin="round"><line x1="22" y1="2" x2="11" y2="13"/>' +
                        '<polygon points="22 2 15 22 11 13 2 9 22 2"/></svg></button>' +
                '</form>' +
                '<div class="hbbot-foot">General health information, not a medical diagnosis.</div>' +
            '</section>';

        document.body.appendChild(root);

        var fab = root.querySelector(".hbbot-fab");
        var tip = root.querySelector(".hbbot-tip");
        var msgs = root.querySelector(".hbbot-msgs");
        var form = root.querySelector(".hbbot-form");
        var input = root.querySelector(".hbbot-input");
        var send = root.querySelector(".hbbot-send");

        var GREETING = "Hello! আমি MediMind AI Assistant। আপনার স্বাস্থ্য সম্পর্কিত প্রশ্ন লিখুন।";
        var SUGGESTIONS = ["জ্বর হলে কী করব?", "মাথাব্যথা কমানোর উপায়", "Healthy diet tips"];

        function addMsg(text, type) {
            var m = document.createElement("div");
            m.className = "hbbot-msg " + type;
            m.textContent = text;
            msgs.appendChild(m);
            msgs.scrollTop = msgs.scrollHeight;
            return m;
        }

        function renderAll() {
            msgs.innerHTML = "";
            addMsg(GREETING, "bot");
            history.forEach(function (item) {
                addMsg(item.content, item.role === "user" ? "user" : "bot");
            });

            if (history.length === 0) {
                var chips = document.createElement("div");
                chips.className = "hbbot-chips";
                SUGGESTIONS.forEach(function (text) {
                    var c = document.createElement("button");
                    c.type = "button";
                    c.className = "hbbot-chip";
                    c.textContent = text;
                    c.addEventListener("click", function () { ask(text); });
                    chips.appendChild(c);
                });
                msgs.appendChild(chips);
            }
        }

        function loadingText(text) {
            if (/[ঀ-৿]/.test(text)) return "উত্তর তৈরি হচ্ছে...";
            if (/\b(ami|amar|apni|tumi|ki|kemon|korbo|hobe|hoy|ache|korche|matha|betha|ghum|kha|chai|keno|kothay|bolun|bolbo)\b/i.test(text)) {
                return "Uttor toiri hocche...";
            }
            return "Generating response...";
        }

        function ask(text) {
            text = (text || "").trim();
            if (!text || send.disabled) return;

            var chips = msgs.querySelector(".hbbot-chips");
            if (chips) chips.remove();

            addMsg(text, "user");
            input.value = "";
            send.disabled = true;

            var loading = addMsg(loadingText(text), "bot");

            var context = history.concat([{ role: "user", content: text }]).map(function (item) {
                return (item.role === "user" ? "User" : "Assistant") + ": " + item.content;
            }).join("\n\n");

            fetch(API_URL, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ message: context })
            })
            .then(function (res) {
                return res.json().then(function (data) {
                    if (!res.ok) throw new Error(data.error || "AI service error");
                    return data;
                });
            })
            .then(function (data) {
                var answer = data.reply || "কোনো উত্তর পাওয়া যায়নি।";
                loading.textContent = answer;
                history.push({ role: "user", content: text }, { role: "assistant", content: answer });
                persist();
            })
            .catch(function (error) {
                loading.textContent = "দুঃখিত, AI-এর সঙ্গে সংযোগ করা যাচ্ছে না। একটু পরে আবার চেষ্টা করুন।";
                console.error(error);
            })
            .then(function () {
                send.disabled = false;
                msgs.scrollTop = msgs.scrollHeight;
                input.focus();
            });
        }

        function setOpen(open) {
            root.classList.toggle("hbbot-is-open", open);
            fab.setAttribute("aria-expanded", open ? "true" : "false");
            tip.classList.remove("hbbot-show");
            if (open) {
                msgs.scrollTop = msgs.scrollHeight;
                setTimeout(function () { input.focus(); }, 250);
            }
        }

        fab.addEventListener("click", function () {
            setOpen(!root.classList.contains("hbbot-is-open"));
        });
        tip.addEventListener("click", function () { setOpen(true); });

        root.querySelector('[data-act="close"]').addEventListener("click", function () { setOpen(false); });
        root.querySelector('[data-act="clear"]').addEventListener("click", function () {
            history = [];
            persist();
            renderAll();
        });

        form.addEventListener("submit", function (event) {
            event.preventDefault();
            ask(input.value);
        });

        document.addEventListener("keydown", function (event) {
            if (event.key === "Escape" && root.classList.contains("hbbot-is-open")) setOpen(false);
        });

        renderAll();

        /* small hint bubble, once per browser tab session */
        var shown = false;
        try { shown = sessionStorage.getItem(TIP_KEY) === "1"; } catch (e) {}
        if (!shown) {
            setTimeout(function () {
                if (root.classList.contains("hbbot-is-open")) return;
                tip.classList.add("hbbot-show");
                try { sessionStorage.setItem(TIP_KEY, "1"); } catch (e) {}
                setTimeout(function () { tip.classList.remove("hbbot-show"); }, 7000);
            }, 1800);
        }
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", build);
    } else {
        build();
    }
})();


/* ===== load the glass sidebar ===== */
(function () {
    var s = document.createElement("script");
    s.src = "sidebar.js";
    document.head.appendChild(s);
})();