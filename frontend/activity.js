/* HealthBridge AI - shared activity helper
   Used by: index.html, activities.html, history.html, diagnosis.html, appointments.html */

const HB_ACTIVITY_KEY = "healthBridgeActivities";

/* Professional line icons (inline SVG, inherit color from CSS) */
const HB_SVG_OPEN =
    '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" ' +
    'stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">';

const HB_CAL =
    HB_SVG_OPEN + '<rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/>' +
    '<line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/>';

const HB_ICONS = {
    created:  HB_SVG_OPEN + '<line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>',
    updated:  HB_SVG_OPEN + '<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>',
    deleted:  HB_SVG_OPEN + '<polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/></svg>',
    assessed: HB_SVG_OPEN + '<polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg>',
    apptCreated: HB_CAL + '<line x1="12" y1="13" x2="12" y2="19"/><line x1="9" y1="16" x2="15" y2="16"/></svg>',
    apptUpdated: HB_CAL + '<polyline points="9 16 11 18 15 14"/></svg>',
    apptDeleted: HB_CAL + '<line x1="10" y1="14" x2="14" y2="18"/><line x1="14" y1="14" x2="10" y2="18"/></svg>',
    fallback: HB_SVG_OPEN + '<circle cx="12" cy="12" r="9"/><polyline points="12 7 12 12 15 14"/></svg>'
};

const HB_ACTIVITY_TYPES = {
    created:  { icon: HB_ICONS.created,  title: "Medical History Created", cls: "act-created" },
    updated:  { icon: HB_ICONS.updated,  title: "Medical History Updated", cls: "act-updated" },
    deleted:  { icon: HB_ICONS.deleted,  title: "Medical History Deleted", cls: "act-deleted" },
    assessed: { icon: HB_ICONS.assessed, title: "AI Assessment Completed", cls: "act-assessed" },
    appointment_created: { icon: HB_ICONS.apptCreated, title: "Appointment Booked",    cls: "act-created" },
    appointment_updated: { icon: HB_ICONS.apptUpdated, title: "Appointment Updated",   cls: "act-updated" },
    appointment_deleted: { icon: HB_ICONS.apptDeleted, title: "Appointment Cancelled", cls: "act-deleted" }
};

function hbGetActivities() {
    try {
        const list = JSON.parse(localStorage.getItem(HB_ACTIVITY_KEY) || "[]");
        return Array.isArray(list) ? list : [];
    } catch (error) {
        return [];
    }
}

function hbSaveActivity(action, description) {
    try {
        const list = hbGetActivities();
        list.unshift({
            action: action,
            description: description || "",
            date: new Date().toISOString()
        });
        localStorage.setItem(HB_ACTIVITY_KEY, JSON.stringify(list.slice(0, 100)));
    } catch (error) {
        console.error("Could not save activity:", error);
    }
}

function hbTimeAgo(isoDate) {
    const then = new Date(isoDate);
    if (isNaN(then.getTime())) return "";

    const seconds = Math.floor((Date.now() - then.getTime()) / 1000);

    if (seconds < 45) return "Just now";

    const minutes = Math.floor(seconds / 60);
    if (minutes < 60) return minutes + (minutes === 1 ? " minute ago" : " minutes ago");

    const hours = Math.floor(minutes / 60);
    if (hours < 24) return hours + (hours === 1 ? " hour ago" : " hours ago");

    // Compare calendar days, not 24h blocks
    const startOf = d => new Date(d.getFullYear(), d.getMonth(), d.getDate());
    const days = Math.round((startOf(new Date()) - startOf(then)) / 86400000);

    if (days === 1) return "Yesterday";
    if (days < 7) return days + " days ago";

    return then.toLocaleDateString(undefined, {
        day: "numeric", month: "short", year: "numeric"
    });
}

function hbBuildActivityItem(activity) {
    const type = HB_ACTIVITY_TYPES[activity.action] ||
        { icon: HB_ICONS.fallback, title: "Health Activity", cls: "act-default" };

    const item = document.createElement("div");
    item.className = "activity-item";

    const icon = document.createElement("div");
    icon.className = "activity-icon " + type.cls;
    // static, trusted SVG markup (not user input)
    icon.innerHTML = type.icon;

    const content = document.createElement("div");
    content.className = "activity-content";

    const title = document.createElement("strong");
    title.textContent = type.title;

    const description = document.createElement("small");
    description.textContent = activity.description || "";

    const time = document.createElement("small");
    time.className = "activity-time";
    time.textContent = hbTimeAgo(activity.date);
    if (activity.date) {
        time.title = new Date(activity.date).toLocaleString();
    }

    content.appendChild(title);
    if (activity.description) content.appendChild(description);
    content.appendChild(time);

    item.appendChild(icon);
    item.appendChild(content);
    return item;
}