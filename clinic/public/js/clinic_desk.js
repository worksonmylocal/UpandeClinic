/* Bilashaka Clinic desk: helpers shared by the Triage, Consultation, Lab and Pharmacy pages. */
window.Desk = (function () {
    const cfg = window.CLINIC || {};
    // The sidebar, in three groups: moving a patient through, the nurses' clinics, and looking back.
    const I = (d) => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
    const PAGES = [
        { key: "triage", label: "Triage", href: "/clinic/triage", group: "Patient flow", icon: I('<path d="M22 12h-4l-3 9L9 3l-3 9H2"/>') },
        { key: "consultation", label: "Consultation", href: "/clinic/consultation", group: "Patient flow", icon: I('<path d="M4.8 2.3A.3.3 0 1 0 5 2H4a2 2 0 0 0-2 2v5a6 6 0 0 0 6 6 6 6 0 0 0 6-6V4a2 2 0 0 0-2-2h-1a.2.2 0 1 0 .3.3"/><path d="M8 15v1a6 6 0 0 0 6 6 6 6 0 0 0 6-6v-4"/><circle cx="20" cy="10" r="2"/>') },
        { key: "lab", label: "Laboratory", href: "/clinic/lab", group: "Patient flow", icon: I('<path d="M10 2v7.5L4.5 19A2 2 0 0 0 6.3 22h11.4a2 2 0 0 0 1.8-3L14 9.5V2"/><path d="M8.5 2h7M7 16h10"/>') },
        { key: "pharmacy", label: "Pharmacy", href: "/clinic/pharmacy", group: "Patient flow", icon: I('<path d="m10.5 20.5 10-10a4.95 4.95 0 1 0-7-7l-10 10a4.95 4.95 0 1 0 7 7Z"/><path d="m8.5 8.5 7 7"/>') },
        { key: "antenatal", label: "Antenatal", href: "/clinic/antenatal", group: "Clinics", icon: I('<path d="M19 14c1.5-1.5 3-3.2 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.8 0-3 .5-4.5 2-1.5-1.5-2.7-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4 3 5.5l7 7Z"/>') },
        { key: "mch", label: "MCH & PNC", href: "/clinic/mch", group: "Clinics", icon: I('<path d="M9 12h.01M15 12h.01M10 16c.5.3 1.2.5 2 .5s1.5-.2 2-.5"/><path d="M19 6.3a9 9 0 0 1 1.8 3.9 2 2 0 0 1 0 3.6 9 9 0 0 1-17.6 0 2 2 0 0 1 0-3.6A9 9 0 0 1 12 3c2 0 3.5 1.1 3.5 2.5s-.9 2.5-2 2.5c-.8 0-1.5-.4-1.5-1"/>') },
        { key: "tb", label: "TB Clinic", href: "/clinic/tb", group: "Clinics", icon: I('<path d="M6.1 15.9A5 5 0 0 1 2 11V8a4 4 0 0 1 8 0v12"/><path d="M17.9 15.9A5 5 0 0 0 22 11V8a4 4 0 0 0-8 0v12M10 12h4"/>') },
        { key: "hts", label: "HTS", href: "/clinic/hts", group: "Clinics", icon: I('<path d="M12 22c5-3 7-7 7-11a7 7 0 0 0-14 0c0 4 2 8 7 11Z"/><path d="M9 11h6M12 8v6"/>') },
        { key: "patientfiles", label: "Patient Files", href: "/clinic/patientfiles", group: "Records & reports", icon: I('<path d="M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.7-.9l-.8-1.2A2 2 0 0 0 7.9 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z"/>') },
        { key: "insights", label: "Insights", href: "/clinic/insights", group: "Records & reports", icon: I('<path d="M3 3v18h18"/><path d="M18 17V9M13 17V5M8 17v-3"/>') },
        { key: "reports", label: "Reports", href: "/clinic/reports", group: "Records & reports", icon: I('<path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4M8 13h8M8 17h5"/>') },
        { key: "management", label: "Management", href: "/clinic/management", group: "Records & reports", icon: I('<path d="M12.2 2h-.4a2 2 0 0 0-2 2v.2a2 2 0 0 1-1 1.7l-.4.3a2 2 0 0 1-2 0l-.2-.1a2 2 0 0 0-2.7.7l-.2.4a2 2 0 0 0 .7 2.7l.2.1a2 2 0 0 1 1 1.7v.5a2 2 0 0 1-1 1.7l-.2.1a2 2 0 0 0-.7 2.7l.2.4a2 2 0 0 0 2.7.7l.2-.1a2 2 0 0 1 2 0l.4.3a2 2 0 0 1 1 1.7v.2a2 2 0 0 0 2 2h.4a2 2 0 0 0 2-2v-.2a2 2 0 0 1 1-1.7l.4-.3a2 2 0 0 1 2 0l.2.1a2 2 0 0 0 2.7-.7l.2-.4a2 2 0 0 0-.7-2.7l-.2-.1a2 2 0 0 1-1-1.7v-.5a2 2 0 0 1 1-1.7l.2-.1a2 2 0 0 0 .7-2.7l-.2-.4a2 2 0 0 0-2.7-.7l-.2.1a2 2 0 0 1-2 0l-.4-.3a2 2 0 0 1-1-1.7V4a2 2 0 0 0-2-2z"/><circle cx="12" cy="12" r="3"/>') },
    ];
    const COLORS = { emp: "#2c6bb3", com: "#228883", ink: "#0a0a0a", warn: "#b9770e", bad: "#c4302b", good: "#1a8a3a" };

    // ---------------------------------------------------------------- utils
    const esc = (s) =>
        String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
    const $ = (sel, root = document) => root.querySelector(sel);
    const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
    const num = (n) => Number(n || 0).toLocaleString();
    const initials = (name) =>
        String(name || "?").split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join("").toUpperCase();
    const timeOf = (dt) => (dt ? String(dt).slice(11, 16) : "");
    const dateOf = (dt) => (dt ? String(dt).slice(0, 10) : "");
    const duration = (mins) => {
        mins = Number(mins || 0);
        if (mins < 60) return `${mins} min`;
        const h = Math.floor(mins / 60);
        return h >= 24 ? `${Math.floor(h / 24)} d` : `${h} h ${mins % 60} min`;
    };
    const waitClass = (mins, warnAt = 20, badAt = 45) => (mins >= badAt ? "bad" : mins >= warnAt ? "warn" : "");
    const wait = (mins, warnAt, badAt) => `<span class="wait ${waitClass(mins, warnAt, badAt)}">${duration(mins)}</span>`;
    const typeTag = (t) =>
        t === "Employee" ? '<span class="tag tag--emp">Employee</span>' : '<span class="tag tag--com">Community</span>';
    const pill = (text, cls = "mute") => `<span class="pill ${cls}">${esc(text)}</span>`;
    const ageSex = (r) => [r.age_years != null && r.age_years !== "" ? r.age_years + " yrs" : r.age, r.sex].filter(Boolean).join(" · ");
    const split = (e, c) => `${num(e)} employee${Number(e) === 1 ? "" : "s"} · ${num(c)} community`;
    const money = (n) => "KSh " + Number(n || 0).toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 2 });
    const empty = (msg) => `<div class="empty empty--pad">${esc(msg)}</div>`;
    const plain = (html) => {
        const d = document.createElement("div");
        d.innerHTML = html;
        return d.textContent;
    };

    // ---------------------------------------------------------------- toast
    function toast(msg, type = "") {
        let box = $(".toasts");
        if (!box) {
            box = document.createElement("div");
            box.className = "toasts";
            document.body.appendChild(box);
        }
        const t = document.createElement("div");
        t.className = "toast" + (type ? " toast--" + type : "");
        t.textContent = msg;
        box.appendChild(t);
        setTimeout(() => t.remove(), type === "error" ? 7000 : 3500);
    }

    // ---------------------------------------------------------------- api
    function serverMessage(data) {
        try {
            const msgs = JSON.parse(data._server_messages || "[]").map((m) => plain(JSON.parse(m).message));
            if (msgs.length) return msgs.join(" ");
        } catch (e) { /* fall through */ }
        if (data.exception) return String(data.exception).split(":").slice(1).join(":").trim() || "Something went wrong";
        return "Something went wrong";
    }

    async function call(method, args = {}, { quiet = false } = {}) {
        let res, data;
        try {
            res = await fetch("/api/method/clinic.api." + method, {
                method: "POST",
                headers: { "Content-Type": "application/json", Accept: "application/json", "X-Frappe-CSRF-Token": cfg.csrf },
                credentials: "same-origin",
                body: JSON.stringify(args),
            });
            data = await res.json();
        } catch (e) {
            if (!quiet) toast("Could not reach the server. Check the connection.", "error");
            const err = new Error("network");
            err.handled = true;
            throw err;
        }
        if (!res.ok) {
            if (res.status === 401 || res.status === 403 && data.exc_type === "AuthenticationError") {
                location.href = "/login?redirect-to=" + encodeURIComponent(location.pathname);
            }
            const msg = serverMessage(data);
            if (!quiet) toast(msg, "error");
            const err = new Error(msg);
            err.handled = true;
            throw err;
        }
        return data.message;
    }

    // ---------------------------------------------------------------- idle screen lock
    const DEFAULT_IDLE_MS = 15 * 60 * 1000;
    const LOGO = "/assets/clinic/images/northlake-mark.svg";
    // drifting hospital icons: cross, heart, pill, syringe, stethoscope, drop
    const ICONS = [
        '<svg viewBox="0 0 24 24"><path d="M9 2h6v7h7v6h-7v7H9v-7H2V9h7z"/></svg>',
        '<svg viewBox="0 0 24 24"><path d="M12 21s-8-5.3-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 10c0 5.7-8 11-8 11z"/></svg>',
        '<svg viewBox="0 0 24 24"><path d="M4.2 13.8 13.8 4.2a4.2 4.2 0 0 1 6 6l-9.6 9.6a4.2 4.2 0 0 1-6-6zM9 9l6 6" fill-rule="evenodd"/></svg>',
        '<svg viewBox="0 0 24 24"><path d="M19 2l3 3-2 2-1-1-3 3 1 1-8 8-3 1-2 2-2-2 2-2 1-3 8-8 1 1 3-3-1-1z"/></svg>',
        '<svg viewBox="0 0 24 24"><path d="M12 2s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z"/></svg>',
        '<svg viewBox="0 0 24 24"><path d="M6 3v6a4 4 0 0 0 8 0V3h-2v6a2 2 0 0 1-4 0V3zm4 12.5V16a4 4 0 0 0 8 0v-1.1a3 3 0 1 0-2 0V16a2 2 0 0 1-4 0v-.5z"/></svg>',
    ];
    let lockEl = null;

    function lockMarkup(name) {
        const floaters = Array.from({ length: 22 }, (_, i) => {
            const size = 22 + ((i * 17) % 34), left = (i * 37) % 100, delay = -((i * 1.7) % 18), dur = 14 + ((i * 5) % 12);
            return `<i class="fl fl--${i % 5}" style="left:${left}%;width:${size}px;height:${size}px;animation-duration:${dur}s;animation-delay:${delay}s">${ICONS[i % ICONS.length]}</i>`;
        }).join("");
        return `<div class="lk__bg"></div><div class="lk__floaters" aria-hidden="true">${floaters}</div>
            <svg class="lk__ecg" viewBox="0 0 1200 120" preserveAspectRatio="none" aria-hidden="true">
                <path class="lk__ecg-base" d="M0 60 H300 l20 -8 20 8 H430 l15 -50 25 100 20 -85 15 35 H700 l20 -10 20 10 H1200"/>
                <path class="lk__ecg-live" d="M0 60 H300 l20 -8 20 8 H430 l15 -50 25 100 20 -85 15 35 H700 l20 -10 20 10 H1200"/>
            </svg>
            <div class="lk__card">
                <div class="lk__logo"><span class="lk__ring"></span><span class="lk__ring lk__ring--2"></span><img src="${LOGO}" alt=""></div>
                <h2 class="lk__name">${esc(name)}</h2>
                <p class="lk__msg">This page has been inactive</p>
                <p class="lk__sub">Your screen is locked to protect patient information. Enter your 4-digit PIN to continue.</p>
                <div class="lk__pin" id="lk-pin" role="group" aria-label="4-digit PIN">
                    ${[0, 1, 2, 3].map((i) => `<input type="password" inputmode="numeric" pattern="[0-9]*" maxlength="1" autocomplete="off" aria-label="PIN digit ${i + 1}" data-i="${i}">`).join("")}
                </div>
                <div class="lk__err" id="lk-err" role="alert"></div>
                <a class="lk__out" href="/api/method/logout" id="lk-out">Not you? Sign out</a>
            </div>`;
    }

    function showLock(name) {
        if (lockEl) return;
        lockEl = document.createElement("div");
        lockEl.id = "idle-lock";
        lockEl.className = "lk";
        lockEl.setAttribute("role", "dialog");
        lockEl.setAttribute("aria-modal", "true");
        lockEl.setAttribute("aria-label", "Screen locked");
        lockEl.innerHTML = lockMarkup(name);
        document.body.appendChild(lockEl);
        document.body.classList.add("lk-on");
        Array.from(document.body.children).forEach((c) => { if (c !== lockEl && c.tagName !== "SCRIPT") c.setAttribute("inert", ""); });
        const boxes = Array.from(lockEl.querySelectorAll("[data-i]"));
        const err = lockEl.querySelector("#lk-err");
        const pin = () => boxes.map((b) => b.value).join("");
        let busy = false;
        const reset = (message) => {
            err.textContent = message || "";
            lockEl.querySelector("#lk-pin").classList.remove("shake"); void lockEl.offsetWidth;
            if (message) lockEl.querySelector("#lk-pin").classList.add("shake");
            boxes.forEach((b) => (b.value = ""));
            boxes[0].focus();
        };
        const submit = async () => {
            if (busy || pin().length !== 4) return;
            busy = true;
            try {
                await call("lock.unlock", { pin: pin() }, { quiet: true });
                hideLock(true);
            } catch (e) {
                reset(e.message || "Wrong PIN");
            } finally { busy = false; }
        };
        boxes.forEach((b, i) => {
            b.addEventListener("input", () => {
                b.value = b.value.replace(/\D/g, "").slice(-1);
                if (b.value && i < 3) boxes[i + 1].focus();
                submit();
            });
            b.addEventListener("keydown", (e) => {
                if (e.key === "Backspace" && !b.value && i > 0) { boxes[i - 1].focus(); boxes[i - 1].value = ""; }
                if (e.key === "Enter") submit();
            });
            b.addEventListener("paste", (e) => {
                const digits = (e.clipboardData.getData("text") || "").replace(/\D/g, "").slice(0, 4);
                if (!digits) return;
                e.preventDefault();
                digits.split("").forEach((d, k) => (boxes[k].value = d));
                (boxes[digits.length - 1] || boxes[3]).focus();
                submit();
            });
        });
        // keep the keyboard inside the lock: nothing behind it can be reached
        lockEl.addEventListener("keydown", (e) => { if (e.key === "Escape") e.preventDefault(); });
        lockEl.addEventListener("focusout", () => setTimeout(() => { if (lockEl && !lockEl.contains(document.activeElement)) boxes[boxes.findIndex((b) => !b.value) === -1 ? 3 : boxes.findIndex((b) => !b.value)].focus(); }, 0));
        lockEl.querySelector("#lk-out").addEventListener("click", async (e) => {
            e.preventDefault();
            try { await fetch("/api/method/logout", { method: "POST", headers: { "X-Frappe-CSRF-Token": cfg.csrf }, credentials: "same-origin" }); } catch (x) { /* go to login anyway */ }
            location.href = "/login";
        });
        boxes[0].focus();
    }

    function hideLock(announce) {
        if (!lockEl) return;
        lockEl.remove();
        lockEl = null;
        document.body.classList.remove("lk-on");
        Array.from(document.body.children).forEach((c) => c.removeAttribute("inert"));
        try { localStorage.setItem("clinic.lastActive", String(Date.now())); if (announce) localStorage.setItem("clinic.unlocked", String(Date.now())); } catch (e) { /* storage blocked */ }
    }

    /** Starts the inactivity watch. A user without a PIN is never locked (nothing could unlock them). */
    async function idleLock() {
        const st = await call("lock.status", {}, { quiet: true }).catch(() => null);
        if (!st || !st.has_pin) return;
        const IDLE_MS = (Number(st.minutes) > 0 ? Number(st.minutes) * 60 * 1000 : DEFAULT_IDLE_MS);
        const profile = await call("common.clinic_profile", {}, { quiet: true }).catch(() => ({}));
        const name = (profile && profile.clinic_name) || "Northlake Medical Centre";
        const store = {
            get: (k) => { try { return Number(localStorage.getItem(k)) || 0; } catch (e) { return 0; } },
            set: (k, v) => { try { localStorage.setItem(k, String(v)); } catch (e) { /* storage blocked */ } },
        };
        let last = Date.now();
        const touch = () => {
            const now = Date.now();
            if (lockEl || now - last < 1000) return;   // write at most once a second
            last = now;
            store.set("clinic.lastActive", now);
        };
        ["mousemove", "mousedown", "click", "keydown", "wheel", "scroll", "touchstart", "pointerdown"].forEach((ev) =>
            window.addEventListener(ev, touch, { capture: true, passive: true }));
        store.set("clinic.lastActive", Date.now());
        const engage = (announce) => {
            if (lockEl) return;
            showLock(name);
            if (announce) { call("lock.lock", {}, { quiet: true }).catch(() => {}); store.set("clinic.locked", Date.now()); }
        };
        // another tab locked or unlocked this user
        window.addEventListener("storage", (e) => {
            if (e.key === "clinic.locked" && e.newValue) engage(false);
            if (e.key === "clinic.unlocked" && e.newValue) hideLock(false);
        });
        if (st.locked) engage(false);   // a refresh must not skip the PIN
        setInterval(() => {
            if (lockEl) return;
            if (Date.now() - Math.max(store.get("clinic.lastActive"), last) >= IDLE_MS) engage(true);
        }, 5000);
    }

    // ---------------------------------------------------------------- charged procedures (shared by the doctor and clinic desks)
    let procedureCache = null;
    /** A picker for the procedures done at this visit. `rows` is edited in place; onChange fires after each edit. */
    async function procedurePicker(el, rows, { locked, onChange }) {
        if (!procedureCache) procedureCache = await call("consultation.procedure_list", {}, { quiet: true }).catch(() => []);
        const list = procedureCache;
        const price = (name) => (list.find((p) => p.procedure === name) || {}).price;
        const draw = () => {
            el.innerHTML = `<div class="subhead">Procedures done (charged)</div>
                ${locked ? "" : '<div class="field"><input class="input" id="proc-add" placeholder="Search a procedure to add…"></div>'}
                ${rows.length ? `<table class="rtable"><tr><th>Procedure</th><th class="num" style="width:90px">Qty</th><th class="num" style="width:110px">Charge</th><th style="width:40px"></th></tr>
                    ${rows.map((r, i) => `<tr><td>${esc(r.procedure)}</td><td class="num">${locked ? esc(r.qty) : `<input type="number" min="1" data-pq="${i}" value="${esc(r.qty || 1)}" style="width:70px">`}</td>
                        <td class="num">${Number(price(r.procedure)) ? "KSh " + num(price(r.procedure) * (r.qty || 1)) : "free"}</td>
                        <td>${locked ? "" : `<button class="iconx" data-pdel="${i}" title="Remove">×</button>`}</td></tr>`).join("")}</table>`
                    : '<div class="printnote">No procedures recorded.</div>'}`;
            const input = $("#proc-add", el);
            if (input) suggest(input, {
                fetch: (q) => list.filter((p) => !q || p.procedure.toLowerCase().includes(q.toLowerCase())).slice(0, 12),
                render: (p) => ({ main: p.procedure, sub: Number(p.price) ? `KSh ${num(p.price)}` : ["Free", p.note].filter(Boolean).join(" · ") }),
                onPick: (p) => {
                    const existing = rows.find((r) => r.procedure === p.procedure);
                    if (existing) existing.qty = Number(existing.qty || 1) + 1; else rows.push({ procedure: p.procedure, qty: 1 });
                    onChange(); draw();
                },
            });
            $$("[data-pq]", el).forEach((i) => i.addEventListener("input", () => { rows[Number(i.dataset.pq)].qty = Math.max(1, Number(i.value) || 1); onChange(); }));
            $$("[data-pdel]", el).forEach((b) => b.addEventListener("click", () => { rows.splice(Number(b.dataset.pdel), 1); onChange(); draw(); }));
        };
        draw();
    }

    // ---------------------------------------------------------------- shell
    /** Collapse the sidebar to icons and back (remembered per browser; Ctrl+[ too). Small screens start collapsed. */
    function railToggle(btn) {
        const KEY = "clinic.rail";
        const apply = (min) => {
            document.body.classList.toggle("rail-min", min);
            btn.setAttribute("aria-pressed", String(min));
            btn.setAttribute("aria-label", min ? "Expand sidebar" : "Collapse sidebar");
            btn.title = min ? "Expand sidebar" : "Collapse sidebar";
        };
        let min = false;
        try { min = localStorage.getItem(KEY) === "1" || matchMedia("(max-width:760px)").matches; } catch (e) { /* private mode */ }
        apply(min);
        btn.addEventListener("click", () => {
            min = !min;
            apply(min);
            try { localStorage.setItem(KEY, min ? "1" : "0"); } catch (e) { /* private mode */ }
        });
        document.addEventListener("keydown", (e) => { if (e.key === "[" && (e.ctrlKey || e.metaKey)) { e.preventDefault(); btn.click(); } });
    }
    async function shell({ page, eyebrow, title, sub, tools = "" }) {
        document.body.dataset.desk = page;   // each desk has its own accent colour (see the stylesheet)
        const who = await call("common.whoami", {}, { quiet: true }).catch(() => ({ pages: [page], full_name: cfg.user, user: cfg.user }));
        const mine = PAGES.filter((p) => who.pages.includes(p.key));
        const nav = [...new Set(mine.map((p) => p.group))].map((g) => `<span class="rail__group">${esc(g)}</span>` +
            mine.filter((p) => p.group === g).map((p) => `<a href="${p.href}" class="rail__item${p.key === page ? " on" : ""}" title="${esc(p.label)}"${p.key === page ? ' aria-current="page"' : ""}>${p.icon}<span class="rail__lbl">${esc(p.label)}</span></a>`).join("")).join("");
        $("#topbar").className = "rail";
        $("#topbar").setAttribute("aria-label", "Clinic desks");
        $("#topbar").innerHTML = `
            <a class="rail__brand" href="/clinic" title="Clinic home">
                <img class="brand__mark" src="/assets/clinic/images/northlake-mark.svg" alt="">
                <span class="brand__text rail__lbl"><b>Northlake</b><small>Medical Centre · Rocco</small></span>
            </a>
            <nav class="rail__nav">${nav}</nav>
            <div class="rail__foot">
                <div class="avatar" title="${esc(who.full_name || who.user)}">${esc(initials(who.full_name || who.user))}</div>
                <span class="rail__who rail__lbl"><b>${esc(who.full_name || who.user)}</b><small>${esc(who.user)}</small></span>
                <a class="rail__desk" href="/desk" title="Back to the desk" aria-label="Back to the desk">${I('<path d="M3 11l9-8 9 8"/><path d="M5 10v10h14V10"/><path d="M10 20v-6h4v6"/>')}</a>
            </div>`;
        const page_ = $(".page");
        if (page_ && !$(".rail__toggle")) page_.insertAdjacentHTML("afterbegin", `<button class="rail__toggle" type="button" aria-label="Collapse sidebar">${I('<rect width="18" height="18" x="3" y="3" rx="2"/><path d="M9 3v18"/>')}</button>`);
        document.body.classList.add("has-rail");
        railToggle($(".rail__toggle"));
        $("#pagehead").innerHTML = `
            <div>
                <div class="pagehead__eyebrow">${esc(eyebrow)}</div>
                <h1 class="pagehead__title">${esc(title)}</h1>
                <p class="pagehead__sub">${esc(sub)}</p>
            </div>
            <div class="pagehead__tools">${tools}</div>`;
        idleLock();
        return who;
    }

    // Queue cards: show at most `n` at a time and scroll through the rest.
    const listScroll = new WeakMap();
    function limitList(el, n = 5) {
        if (!listScroll.has(el)) {
            listScroll.set(el, 0);
            el.addEventListener("scroll", () => listScroll.set(el, el.scrollTop), { passive: true });
        }
        el.style.maxHeight = "";
        el.classList.remove("scrolls");
        const cards = Array.from(el.children).filter((c) => c.classList.contains("qcard"));
        if (cards.length <= n || !el.offsetParent) return; // few entries, or hidden tab (measured when shown)
        const gap = parseFloat(getComputedStyle(el).rowGap) || 0;
        const height = cards.slice(0, n).reduce((sum, c) => sum + c.offsetHeight, 0) + gap * (n - 1);
        el.style.maxHeight = Math.ceil(height) + "px";
        el.classList.add("scrolls");
        el.scrollTop = listScroll.get(el) || 0;
    }
    const limitAll = () => $$(".queue").forEach((q) => limitList(q));
    new MutationObserver((mutations) => {
        const lists = new Set();
        mutations.forEach((m) => { const q = m.target.closest && m.target.closest(".queue"); if (q) lists.add(q); });
        lists.forEach((q) => limitList(q));
    }).observe(document.body, { childList: true, subtree: true });
    window.addEventListener("resize", limitAll);

    // Tables: any list table that is not already in a scroll box gets one (fixed header, scrolls past ~10 rows).
    function boxTables(root) {
        const tables = root.matches && root.matches("table.dtable,table.table") ? [root] : Array.from(root.querySelectorAll ? root.querySelectorAll("table.dtable,table.table") : []);
        tables.forEach((t) => {
            if (t.closest(".tscroll,.noscroll,.modal,.sheet")) return;
            const box = document.createElement("div");
            box.className = "tscroll";
            t.parentNode.insertBefore(box, t);
            box.appendChild(t);
        });
    }
    boxTables(document.body);
    new MutationObserver((mutations) => mutations.forEach((m) => m.addedNodes.forEach((n) => { if (n.nodeType === 1) boxTables(n); })))
        .observe(document.body, { childList: true, subtree: true });
    // Card heights change once the web font has loaded, so measure again then.
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => setTimeout(limitAll, 50));
    window.addEventListener("load", () => setTimeout(limitAll, 300));

    function tabs(onChange) {
        $$(".tab").forEach((btn) =>
            btn.addEventListener("click", () => {
                $$(".tab").forEach((b) => b.classList.remove("on"));
                $$(".tabpanel").forEach((c) => c.classList.remove("on"));
                btn.classList.add("on");
                $("#tab-" + btn.dataset.tab).classList.add("on");
                requestAnimationFrame(limitAll);
                if (onChange) onChange(btn.dataset.tab);
            })
        );
    }

    const REFRESH_ICON =
        '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="23 4 23 10 17 10"/><polyline points="1 20 1 14 7 14"/><path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"/></svg>';

    let openModals = 0;
    function poll(fn, ms = 30000) {
        setInterval(() => {
            if (document.visibilityState === "visible" && !openModals) fn();
        }, ms);
    }

    // ---------------------------------------------------------------- blocks
    // Every desk's number tiles share one look (the coloured tiles). A tile marked good / warn / bad / info takes that
    // status colour; the rest take the palette in order. The icon comes from what the label is about.
    const KPI_ICON = [[/wait|time|turnaround|door/i, "clock"], [/lab|test|sample|result/i, "flask"], [/refer|sent|external/i, "out"],
        [/allerg|alert|accident|incident|positive|abnormal|defaulter|severe/i, "alert"], [/sick|day|week|month|date/i, "cal"],
        [/drug|dispens|pharm|stock|prescri/i, "pill"], [/fee|bill|paid|ksh|cost|invoice|waive|outstanding/i, "doc"],
        [/seen|patient|client|visit|employee|community|male|female|mother|child|clinic/i, "users"]];
    function kpis(el, items) {
        const P = { good: LEVEL.good, warn: LEVEL.warn, bad: LEVEL.bad, info: PALETTE[0] };
        livelyTiles(el, items.map((k, i) => ({ ...k, color: P[k.cls] || PALETTE[i % PALETTE.length],
            icon: ICO[(KPI_ICON.find(([re]) => re.test(k.label)) || [, "pulse"])[1]] })));
    }

    function hbars(el, rows, { nameKey = "label", valueKey = "value", format = num, cls = () => "", wide = false } = {}) {
        if (!rows.length) { el.innerHTML = empty("No data yet."); return; }
        const max = Math.max(...rows.map((r) => Number(r[valueKey]) || 0), 1);
        el.innerHTML = rows.map((r) => `<div class="hb${wide ? " hb--wide" : ""}">
            <div class="hb__name" title="${esc(r[nameKey])}">${esc(r[nameKey])}</div>
            <div class="hb__lane"><div class="hb__est"></div><div class="hb__act ${cls(r)}" style="width:${(Number(r[valueKey]) || 0) / max * 100}%"></div></div>
            <div class="hb__pct">${format(r[valueKey], r)}</div></div>`).join("");
    }

    const charts = {};
    // Same look as the Harvest portal: smooth lines over a fading fill, ringed points, a dark tooltip,
    // no axis borders, and a legend under the chart that turns a series on and off.
    const rgba = (hex, a) => { const n = parseInt(String(hex).slice(1, 7), 16); return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})`; };
    const fade = (color) => ({ chart: c }) => {
        const a = c.chartArea;
        if (!a) return rgba(color, 0.12);
        const g = c.ctx.createLinearGradient(0, a.top, 0, a.bottom);
        g.addColorStop(0, rgba(color, 0.28)); g.addColorStop(1, rgba(color, 0));
        return g;
    };
    function chart(id, config) {
        const ctx = document.getElementById(id);
        if (!ctx || !window.Chart) return;
        if (charts[id]) charts[id].destroy();
        Object.assign(Chart.defaults.font, { family: "'DM Sans', 'Poppins', -apple-system, 'Segoe UI', sans-serif", size: 11, weight: 400 });
        Chart.defaults.color = "#9ca3af";
        const ring = config.type === "doughnut", sets = config.data.datasets;
        sets.forEach((d) => {
            const c = typeof d.borderColor === "string" ? d.borderColor : Array.isArray(d.backgroundColor) ? null : d.backgroundColor;
            if (config.type === "line" && typeof c === "string") Object.assign(d, {
                tension: 0.4, borderWidth: 2.5, backgroundColor: d.fill === false ? "transparent" : fade(c), fill: d.fill !== false && (sets.length === 1 || d.fill),
                pointRadius: d.pointRadius === 0 ? 0 : 3, pointHoverRadius: 7, pointBackgroundColor: c, pointBorderColor: "#fff", pointBorderWidth: 2, pointStyle: "circle",
            });
            if (config.type === "bar") Object.assign(d, { borderRadius: 6, borderSkipped: false, maxBarThickness: d.maxBarThickness || 34 });
            if (ring) Object.assign(d, { borderWidth: 2, borderColor: "#fff", hoverOffset: 6 });
        });
        const o = config.options = Object.assign({ responsive: true, maintainAspectRatio: true }, config.options || {});
        o.interaction = o.interaction || (ring ? undefined : { intersect: false, mode: "index" });
        const legendWanted = ring || sets.length > 1;
        o.plugins = Object.assign({}, o.plugins, {
            legend: { display: false },
            tooltip: { backgroundColor: "rgba(15, 23, 42, 0.92)", padding: 12, cornerRadius: 10, boxPadding: 4, borderColor: "rgba(255,255,255,0.1)", borderWidth: 1,
                usePointStyle: true, titleFont: { size: 12, weight: 500 }, bodyFont: { size: 12 } },
        });
        if (!ring) {
            const s = o.scales || {};
            const axis = (base, own) => Object.assign({}, base, own, { border: { display: false }, grid: Object.assign({}, base.grid, (own || {}).grid), ticks: Object.assign({}, base.ticks, (own || {}).ticks) });
            o.scales = Object.assign({}, s, {
                x: axis({ grid: { display: false }, ticks: { maxTicksLimit: 12, maxRotation: 0, autoSkip: true } }, s.x),
                y: axis({ beginAtZero: true, grid: { color: "rgba(0,0,0,0.06)", drawTicks: false }, ticks: { padding: 8, maxTicksLimit: 6, precision: 0 } }, s.y),
            });
        }
        charts[id] = new Chart(ctx, config);
        // the legend: a row of swatches under the chart; tap one to hide or show it
        ctx.parentElement.querySelector(`.clegend[data-for="${id}"]`)?.remove();
        if (!legendWanted) return;
        const items = ring ? config.data.labels.map((l, i) => ({ label: l, color: sets[0].backgroundColor[i % sets[0].backgroundColor.length] }))
            : sets.map((d) => ({ label: d.label, color: typeof d.borderColor === "string" ? d.borderColor : d.backgroundColor }));
        const lg = document.createElement("div");
        lg.className = "clegend"; lg.dataset.for = id;
        lg.innerHTML = items.map((it, i) => `<button type="button" data-i="${i}" style="--c:${it.color}"><i></i>${esc(it.label)}</button>`).join("");
        ctx.insertAdjacentElement("afterend", lg);
        lg.querySelectorAll("button").forEach((b) => b.addEventListener("click", () => {
            const c = charts[id], i = Number(b.dataset.i);
            if (ring) c.toggleDataVisibility(i); else c.setDatasetVisibility(i, !c.isDatasetVisible(i));
            b.classList.toggle("off"); c.update();
        }));
    }
    const stackedDatasets = (rows) => [
        { label: "Employees", data: rows.map((r) => Number(r.employees || 0)), backgroundColor: COLORS.emp, borderRadius: 6, maxBarThickness: 34 },
        { label: "Community", data: rows.map((r) => Number(r.community || 0)), backgroundColor: COLORS.com, borderRadius: 6, maxBarThickness: 34 },
    ];
    const stackedOptions = { scales: { x: { stacked: true, grid: { display: false } }, y: { stacked: true, beginAtZero: true, ticks: { precision: 0 }, grid: { color: "rgba(10,10,10,0.05)" } } } };

    // ---------------------------------------------------------------- modal
    function modal({ title, sub = "", body = "", foot = [], size = "", onClose }) {
        const back = document.createElement("div");
        back.className = "modal-back";
        back.innerHTML = `<div class="modal ${size ? "modal--" + size : ""}" role="dialog" aria-modal="true">
            <div class="modal__head"><div><h2>${esc(title)}</h2>${sub ? `<p>${sub}</p>` : ""}</div>
            <button class="modal__x" aria-label="Close">&times;</button></div>
            <div class="modal__body"></div><div class="modal__foot"></div></div>`;
        document.body.appendChild(back);
        openModals++;
        const bodyEl = $(".modal__body", back);
        const footEl = $(".modal__foot", back);
        if (typeof body === "string") bodyEl.innerHTML = body; else bodyEl.appendChild(body);

        const handle = {
            el: back, body: bodyEl, foot: footEl,
            close() {
                if (!back.isConnected) return;
                back.remove();
                openModals--;
                document.removeEventListener("keydown", onKey);
                if (onClose) onClose();
            },
            setFoot(buttons) {
                footEl.innerHTML = "";
                buttons.forEach((b) => {
                    const btn = document.createElement("button");
                    btn.className = "btn " + (b.cls || "");
                    btn.textContent = b.label;
                    btn.addEventListener("click", async () => {
                        if (!b.onClick) return handle.close();
                        const all = $$("button", footEl);
                        all.forEach((x) => (x.disabled = true));
                        try { await b.onClick(handle); }
                        catch (e) { if (!e.handled) { console.error(e); toast(e.message || "Something went wrong", "error"); } }
                        finally { all.forEach((x) => (x.disabled = false)); }
                    });
                    footEl.appendChild(btn);
                });
                footEl.style.display = buttons.length ? "" : "none";
            },
        };
        const onKey = (e) => { if (e.key === "Escape" && !$(".suggest__list")) handle.close(); };
        document.addEventListener("keydown", onKey);
        $(".modal__x", back).addEventListener("click", () => handle.close());
        handle.setFoot(foot);
        return handle;
    }

    // A date box shows the browser's own order (mm/dd on a US-set computer). Say the date in words beside it,
    // so 03/04 can never be read the wrong way round.
    document.addEventListener("change", (e) => {
        const d = e.target;
        if (!(d instanceof HTMLInputElement) || d.type !== "date") return;
        let say = d.parentElement.querySelector(":scope > .datesay");
        if (!say) { say = document.createElement("small"); say.className = "datesay"; d.insertAdjacentElement("afterend", say); }
        say.textContent = d.value ? new Date(d.value + "T00:00").toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "long", year: "numeric" }) : "";
    });

    // ---------------------------------------------------------------- forms
    function field(name, label, o = {}) {
        const { type = "text", value = "", options = [], required, placeholder = "", rows = 3, help = "", attrs = "", cls = "" } = o;
        const val = value == null ? "" : value;
        let input;
        if (type === "textarea") {
            input = `<textarea data-f="${name}" rows="${rows}" placeholder="${esc(placeholder)}" ${attrs}>${esc(val)}</textarea>`;
        } else if (type === "select") {
            input = `<select data-f="${name}" ${attrs}>${options.map((op) => {
                const v = typeof op === "object" ? op.value : op;
                const l = typeof op === "object" ? op.label : op;
                return `<option value="${esc(v)}" ${String(v) === String(val) ? "selected" : ""}>${esc(l)}</option>`;
            }).join("")}</select>`;
        } else if (type === "checkbox") {
            return `<label class="check ${cls}"><input type="checkbox" data-f="${name}" ${val && val !== "0" ? "checked" : ""} ${attrs}> ${esc(label)}</label>`;
        } else {
            input = `<input type="${type}" data-f="${name}" value="${esc(val)}" placeholder="${esc(placeholder)}" ${attrs}>`;
        }
        return `<div class="field ${cls}"><label>${esc(label)}${required ? ' <span class="req">*</span>' : ""}</label>${input}${help ? `<small>${help}</small>` : ""}</div>`;
    }

    function read(root) {
        const out = {};
        $$("[data-f]", root).forEach((el) => {
            out[el.dataset.f] = el.type === "checkbox" ? (el.checked ? 1 : 0) : el.value;
        });
        return out;
    }

    function suggest(input, { fetch, render, onPick, allowNew, minChars = 0 }) {
        const wrap = document.createElement("div");
        wrap.className = "suggest";
        input.parentNode.insertBefore(wrap, input);
        wrap.appendChild(input);
        input.setAttribute("autocomplete", "off");
        let list, items = [], idx = -1, timer, seq = 0;

        const hide = () => { if (list) { list.remove(); list = null; } idx = -1; };
        const pick = async (item) => { hide(); await onPick(item); };
        const show = (query) => {
            hide();
            list = document.createElement("div");
            list.className = "suggest__list";
            const rows = items.map((it, i) => {
                const r = render(it);
                return `<div class="suggest__item" data-i="${i}"><span>${esc(r.main)}</span><small>${esc(r.sub || "")}${r.tag ? ` <b class="stk ${r.tagCls || ""}">${esc(r.tag)}</b>` : ""}</small></div>`;
            });
            if (allowNew && query && !items.some((it) => render(it).main.toLowerCase() === query.toLowerCase())) {
                rows.push(`<div class="suggest__item suggest__add" data-new="1">+ Add “${esc(query)}”</div>`);
            }
            if (!rows.length) { list = null; return; }
            list.innerHTML = rows.join("");
            wrap.appendChild(list);
            $$(".suggest__item", list).forEach((el) =>
                el.addEventListener("mousedown", async (e) => {
                    e.preventDefault();
                    if (el.dataset.new) { const created = await allowNew(query); if (created) await pick(created); }
                    else await pick(items[Number(el.dataset.i)]);
                })
            );
        };
        const run = () => {
            const q = input.value.trim();
            if (q.length < minChars) { hide(); return; }
            clearTimeout(timer);
            timer = setTimeout(async () => {
                const mine = ++seq;
                const found = await Promise.resolve(fetch(q)).catch(() => []);
                if (mine !== seq) return;
                items = found;
                show(q);
            }, 180);
        };
        input.addEventListener("input", run);
        input.addEventListener("focus", run);
        input.addEventListener("blur", () => setTimeout(hide, 150));
        input.addEventListener("keydown", (e) => {
            if (!list) return;
            const els = $$(".suggest__item", list);
            if (e.key === "ArrowDown" || e.key === "ArrowUp") {
                e.preventDefault();
                idx = (idx + (e.key === "ArrowDown" ? 1 : -1) + els.length) % els.length;
                els.forEach((el, i) => el.classList.toggle("on", i === idx));
            } else if (e.key === "Enter" && idx >= 0) {
                e.preventDefault();
                els[idx].dispatchEvent(new MouseEvent("mousedown"));
            } else if (e.key === "Escape") { hide(); e.stopPropagation(); }
        });
        return { hide };
    }

    // ---------------------------------------------------------------- domain widgets
    function banner(p, { visit, extra = "", named = true } = {}) {
        const where = p.patient_type === "Employee" ? (p.department || p.section) : p.village;
        const flags = [];
        if (p.allergies) flags.push(`<span class="flag flag--bad" title="Known allergies">⚠ Allergy: ${esc(p.allergies)}</span>`);
        if (p.chronic_conditions) flags.push(`<span class="flag flag--warn">Chronic: ${esc(p.chronic_conditions)}</span>`);
        if (p.blood_group) flags.push(`<span class="flag flag--info">${esc(p.blood_group)}</span>`);
        return `<div class="pbanner">
            <div class="pbanner__avatar">${esc(initials(p.full_name || p.patient_name))}</div>
            <div>
                <div class="pbanner__name">${named ? esc(p.full_name || p.patient_name) + " " : ""}${typeTag(p.patient_type)}</div>
                <div class="pbanner__meta">
                    <span>${esc(p.name || p.patient)}</span>
                    ${ageSex(p) ? `<span>${esc(ageSex(p))}</span>` : ""}
                    ${p.patient_type === "Employee" && p.employer ? `<span>${esc(p.employer)}${p.staff_no ? " · " + esc(p.staff_no) : ""}</span>` : ""}
                    ${where ? `<span>${esc(where)}</span>` : ""}
                    ${p.phone ? `<span>${esc(p.phone)}</span>` : ""}
                    ${visit ? `<span>${esc(visit)}</span>` : ""}
                    ${p.last_visit ? `<span>Last visit ${esc(dateOf(p.last_visit))}</span>` : ""}
                </div>
            </div>
            <div class="pbanner__flags">${flags.join("")}${extra}</div>
        </div>`;
    }

    let mastersCache;
    const masters = () => (mastersCache = mastersCache || call("common.masters"));

    // Text input that searches the facility list and lets staff add a new facility on the spot.
    async function facilityField(input) {
        if (!input) return;
        const m = await masters();
        suggest(input, {
            fetch: (q) => m.facilities.filter((f) => !q || f.name.toLowerCase().includes(q.toLowerCase())).slice(0, 10),
            render: (f) => ({ main: f.name, sub: f.facility_type }),
            onPick: (f) => { input.value = f.name; },
            allowNew: async (name) => {
                await call("common.add_facility", { facility_name: name });
                const f = { name, facility_type: "Clinic" };
                m.facilities.push(f);
                toast(`${name} added to the facility list`);
                return f;
            },
        });
    }

    /**
     * Search existing patients or register a new one.
     * onPick receives the patient card (name, full_name, patient_type, open_visit, ...).
     */
    async function pickPatient({ title = "Find or register a patient", onPick }) {
        const m = await masters();
        const h = modal({
            title,
            sub: "Search by name, ID number, phone or patient number.",
            size: "wide",
            body: `<div class="field"><input class="input" id="pp-q" placeholder="Start typing…" autofocus></div>
                <div id="pp-results" class="queue"></div>
                <div style="margin-top:18px"><button class="btn btn--sm" id="pp-new">+ Register a new patient</button></div>
                <div id="pp-form" style="display:none;margin-top:18px"></div>`,
        });
        const results = $("#pp-results", h.body);
        const chosen = async (p) => { h.close(); await onPick(p); };

        async function search() {
            const rows = await call("common.search_patients", { q: $("#pp-q", h.body).value });
            results.innerHTML = rows.length ? rows.map((p, i) => `<div class="qcard" style="grid-template-columns:1fr auto;padding:14px 18px">
                <div><div class="qcard__name">${esc(p.full_name)} ${typeTag(p.patient_type)}
                    ${p.open_visit ? pill("Open visit · " + p.open_visit.status, "warn") : ""}</div>
                <div class="qcard__meta">${esc(p.name)} · ${esc(ageSex(p))}${p.national_id ? " · ID " + esc(p.national_id) : ""}${p.phone ? " · " + esc(p.phone) : ""}${(p.department || p.village) ? " · " + esc(p.department || p.village) : ""}</div></div>
                <button class="btn btn--primary btn--sm" data-i="${i}">Select</button></div>`).join("") : empty("No matching patient. Register a new one below.");
            $$("button[data-i]", results).forEach((b) => b.addEventListener("click", () => chosen(rows[Number(b.dataset.i)])));
        }
        let t;
        $("#pp-q", h.body).addEventListener("input", () => { clearTimeout(t); t = setTimeout(search, 250); });
        search();

        $("#pp-new", h.body).addEventListener("click", () => {
            $("#pp-new", h.body).style.display = "none";
            const form = $("#pp-form", h.body);
            form.style.display = "block";
            renderNewPatientForm(form, m, chosen);
            $("[data-f=full_name], #emp-q", form)?.focus();
        });
        return h;
    }

    // Popup for a dependant: which farm pays, who the employee is. Resolves with the details, or null when cancelled.
    function dependantPopup(current, employers, genders) {
        return new Promise((resolve) => {
            const dep = { farm: current?.farm || "", relationship: current?.relationship || "", parent: current?.parent || null };
            const usesRecords = () => !!(employers.find((e) => e.name === dep.farm) || {}).uses_employee_records;
            let done = false;
            const finish = (v, hh) => { done = true; hh && hh.close(); resolve(v); };
            const h = modal({
                title: "Dependant",
                sub: "The employee's farm is billed. The patient is still seen as themselves.",
                body: `<div class="grid-2">
                    <div class="field"><label>Farm the employee works for <span class="req">*</span></label>
                        <select id="dp-farm"><option value="">Select the farm</option>${employers.map((e) => `<option ${e.name === dep.farm ? "selected" : ""}>${esc(e.name)}</option>`).join("")}</select></div>
                    <div class="field"><label>Relationship to the employee</label>
                        <select id="dp-rel">${["", "Spouse", "Son", "Daughter", "Parent", "Sibling", "Other"].map((o) => `<option ${o === dep.relationship ? "selected" : ""}>${o}</option>`).join("")}</select></div>
                </div>
                <div id="dp-parent" style="margin-top:12px"></div>`,
                foot: [
                    { label: "Cancel", onClick: (hh) => finish(null, hh) },
                    { label: "Save dependant", cls: "btn--primary", onClick: (hh) => {
                        if (!dep.farm) return toast("Select the farm the employee works for", "warn");
                        if (!dep.parent) return toast("Select the employee this patient is a dependant of", "warn");
                        finish({ ...dep }, hh);
                    } },
                ],
                onClose: () => { if (!done) resolve(null); },
            });
            const area = $("#dp-parent", h.body);
            const drawParent = () => {
                if (!dep.farm) { area.innerHTML = '<div class="printnote">Choose the farm first.</div>'; return; }
                const chosenLine = dep.parent ? `<div class="liveinfo" style="margin-top:8px">Employee: <b>${esc(dep.parent.name)}</b>${dep.parent.detail ? " · " + esc(dep.parent.detail) : ""}</div>` : "";
                area.innerHTML = `<div class="field"><label>Employee <span class="req">*</span></label>
                    <input class="input" id="dp-q" placeholder="${usesRecords() ? "Employee name, number or phone" : "Search employees of " + esc(dep.farm) + " already registered"}" autocomplete="off">
                    ${chosenLine}</div>
                    ${usesRecords() ? "" : '<button class="btn btn--sm" id="dp-add" type="button" style="margin-top:8px">Employee not listed? Add them</button>'}`;
                suggest($("#dp-q", area), usesRecords() ? {
                    fetch: (q) => call("common.search_employees", { q }, { quiet: true }),
                    render: (e) => ({ main: e.employee_name, sub: `${e.name} · ${e.department || ""}` }),
                    onPick: (e) => { dep.parent = { employee: e.name, name: e.employee_name, detail: e.department || e.name }; drawParent(); },
                } : {
                    fetch: (q) => call("common.search_farm_employees", { farm: dep.farm, q }, { quiet: true }),
                    render: (e) => ({ main: e.full_name, sub: [e.staff_no, e.phone, e.name].filter(Boolean).join(" · ") }),
                    onPick: (e) => { dep.parent = { patient: e.name, name: e.full_name, detail: e.staff_no || e.name }; drawParent(); },
                });
                $("#dp-add", area)?.addEventListener("click", () => addParent());
            };
            const addParent = () => {
                const m2 = modal({
                    title: "Add employee of " + dep.farm,
                    body: `<div class="grid-2">
                        ${field("ap_name", "Full name", { required: true })}
                        ${field("ap_staff", "Staff / payroll no.")}
                        ${field("ap_phone", "Phone")}
                        ${field("ap_id", "National ID / Passport")}
                        ${field("ap_sex", "Sex", { type: "select", options: ["", ...genders.filter((g) => ["Male", "Female", "Other"].includes(g))] })}
                    </div>`,
                    foot: [{ label: "Cancel" }, { label: "Add employee", cls: "btn--primary", onClick: async (hh) => {
                        const v = read(m2.body);
                        if (!(v.ap_name || "").trim()) return toast("Enter the employee's name", "warn");
                        const r = await call("common.add_parent_employee", { farm: dep.farm, full_name: v.ap_name, staff_no: v.ap_staff, phone: v.ap_phone, national_id: v.ap_id, sex: v.ap_sex });
                        dep.parent = { patient: r.name, name: r.full_name, detail: v.ap_staff || r.name };
                        hh.close(); toast(r.full_name + " added"); drawParent();
                    } }],
                });
            };
            $("#dp-farm", h.body).addEventListener("change", (e) => { dep.farm = e.target.value; dep.parent = null; drawParent(); });
            $("#dp-rel", h.body).addEventListener("change", (e) => { dep.relationship = e.target.value; });
            drawParent();
        });
    }

    function renderNewPatientForm(form, m, chosen) {
        const employers = m.employers || [];
        let type = "Community Member", employee = null, dep = null;
        let employer = (employers.find((e) => e.uses_employee_records) || employers[0] || {}).name;
        const usesRecords = () => !!(employers.find((e) => e.name === employer) || {}).uses_employee_records;
        const keepValues = (keep) => Object.entries(keep).forEach(([k, v]) => { const el = $(`[data-f=${k}]`, form); if (el && v && !el.value) el.value = v; });
        const draw = () => {
            const fromList = type === "Employee" && usesRecords();
            const typedIn = type === "Employee" && !usesRecords();
            form.innerHTML = `<div class="subhead">New patient</div>
                <div class="seg-toggle">
                    <button data-t="Community Member" class="${type === "Community Member" ? "on" : ""}">Community member</button>
                    <button data-t="Employee" class="${type === "Employee" ? "on" : ""}">Employee</button>
                </div>
                ${type === "Employee" ? `<div class="grid-2">
                    <div class="field"><label>Farm / employer <span class="req">*</span></label>
                        <select id="pp-employer">${employers.map((e) => `<option ${e.name === employer ? "selected" : ""}>${esc(e.name)}</option>`).join("")}</select></div>
                    ${fromList ? `<div class="field"><label>Find employee <span class="req">*</span></label>
                        <input class="input" id="emp-q" placeholder="Employee name, number or phone">
                        ${employee ? `<small>Selected: <b>${esc(employee.employee_name)}</b> (${esc(employee.name)}) ${esc(employee.department || "")}</small>` : ""}</div>`
                        : field("staff_no", "Staff / payroll no.", { required: true })}
                </div>` : ""}
                <div class="grid-3">
                    ${field("full_name", "Full name", { required: true, value: employee?.employee_name || "", attrs: fromList && employee ? "readonly" : "" })}
                    ${field("sex", "Sex", { type: "select", options: ["", ...m.genders.filter((g) => ["Male", "Female", "Other", "Prefer not to say"].includes(g))], value: employee?.gender || "", required: true })}
                    ${field("phone", "Phone", { value: employee?.cell_number || "" })}
                    ${field("date_of_birth", "Date of birth", { type: "date", value: employee?.date_of_birth || "" })}
                    ${field("age_years", "…or age (years)", { type: "number", attrs: 'min="0" max="120"', help: "Used when the date of birth is unknown" })}
                    ${field("national_id", "National ID / Passport")}
                </div>
                ${typedIn ? `<div class="grid-3">${field("section", "Section / department")}</div>` : ""}
                ${type === "Community Member" ? `<div class="grid-3">
                    ${field("village", "Village / Location")}
                    ${field("next_of_kin", "Next of kin")}
                    ${field("next_of_kin_phone", "Next of kin phone")}</div>
                <div class="cccbar ${dep ? "on" : ""}" id="pp-depbar" style="margin:6px 0 14px">
                    <label class="cccbox"><input type="checkbox" id="pp-dep" ${dep ? "checked" : ""}><span class="cccbox__mark"></span>
                        <span class="cccbox__text"><b>Is dependant</b><small>${dep
                            ? `Billed to <b>${esc(dep.farm)}</b> · ${esc(dep.relationship || "dependant")} of <b>${esc(dep.parent.name)}</b> &nbsp;<a href="#" id="pp-dep-edit">Change</a>`
                            : "Tick for the child, spouse or relative of a farm employee. The employee's farm is billed; the patient is still seen as themselves."}</small></span></label>
                </div>` : ""}
                <div class="grid-3">
                    ${field("allergies", "Known allergies", { type: "textarea", rows: 2 })}
                    ${field("chronic_conditions", "Chronic conditions", { type: "textarea", rows: 2 })}
                    ${field("blood_group", "Blood group", { type: "select", options: ["", "A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"] })}
                </div>
                <div style="text-align:right"><button class="btn btn--primary" id="pp-save">Register &amp; continue</button></div>`;
            $$("[data-t]", form).forEach((b) => b.addEventListener("click", () => {
                const keep = read(form); type = b.dataset.t; employee = null; if (type !== "Community Member") dep = null; draw(); keepValues(keep);
            }));
            const askDependant = async () => {
                const keep = read(form);
                const got = await dependantPopup(dep, employers, m.genders);
                if (got) dep = got;
                draw(); keepValues(keep);
            };
            $("#pp-dep", form)?.addEventListener("change", async (e) => {
                if (e.target.checked) await askDependant();
                else { const keep = read(form); dep = null; draw(); keepValues(keep); }
            });
            $("#pp-dep-edit", form)?.addEventListener("click", (e) => { e.preventDefault(); e.stopPropagation(); askDependant(); });
            const empSel = $("#pp-employer", form);
            if (empSel) empSel.addEventListener("change", () => { const keep = read(form); employer = empSel.value; employee = null; draw(); keepValues(keep); });
            if (fromList) {
                suggest($("#emp-q", form), {
                    fetch: (q) => call("common.search_employees", { q }, { quiet: true }),
                    render: (e) => ({ main: e.employee_name, sub: `${e.name} · ${e.department || ""}${e.patient ? " · already a patient" : ""}` }),
                    onPick: async (e) => {
                        if (e.patient) { toast("This employee is already registered."); return chosen((await call("common.search_patients", { q: e.patient }))[0]); }
                        employee = e; const keep = read(form); draw(); keepValues(keep);
                    },
                });
            }
            $("#pp-save", form).addEventListener("click", async (ev) => {
                const btn = ev.currentTarget, v = read(form);
                if (!v.full_name.trim()) return toast("Enter the patient's name", "warn");
                if (!v.sex) return toast("Select the patient's sex", "warn");
                if (fromList && !employee) return toast("Pick the employee from the list", "warn");
                if (typedIn && !(v.staff_no || "").trim()) return toast("Enter the staff / payroll number", "warn");
                if (!v.date_of_birth && v.age_years) {
                    const d = new Date(); d.setFullYear(d.getFullYear() - Number(v.age_years));
                    v.date_of_birth = d.toISOString().slice(0, 10);
                }
                if (!v.date_of_birth) return toast("Enter a date of birth or an age", "warn");
                delete v.age_years;
                btn.disabled = true;
                try {
                    const depData = type === "Community Member" && dep ? {
                        is_dependant: 1, dependant_farm: dep.farm, dependant_relationship: dep.relationship || null,
                        parent_employee: dep.parent.employee || null, parent_patient: dep.parent.patient || null,
                    } : {};
                    const p = await call("common.register_patient", { data: { ...v, ...depData, patient_type: type, employer: type === "Employee" ? employer : null, employee: employee?.name } });
                    toast("Patient registered: " + p.name);
                    await chosen(p);
                } catch (e) { btn.disabled = false; }
            });
        };
        draw();
    }


    // small line icons for tiles
    const IC = (d) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
    const ICO = {
        clock: IC('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'),
        flask: IC('<path d="M9 3h6M10 3v6L4.5 19a2 2 0 0 0 1.8 3h11.4a2 2 0 0 0 1.8-3L14 9V3"/>'),
        pulse: IC('<path d="M3 12h4l2-6 4 12 2-6h6"/>'),
        check: IC('<circle cx="12" cy="12" r="9"/><path d="M8 12.5l3 3 5-6"/>'),
        hourglass: IC('<path d="M6 3h12M6 21h12M7 3c0 5 5 6 5 9s-5 4-5 9M17 3c0 5-5 6-5 9s5 4 5 9"/>'),
        out: IC('<path d="M14 4h6v6M20 4l-9 9M10 6H5a1 1 0 0 0-1 1v12a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-5"/>'),
        users: IC('<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c0-3.5 3-6 6.5-6s6.5 2.5 6.5 6M16 4.5a3.5 3.5 0 0 1 0 7M18.5 14c2 .8 3 2.6 3 5"/>'),
        pill: IC('<rect x="3" y="9" width="18" height="6" rx="3" transform="rotate(-35 12 12)"/>'),
        box: IC('<path d="M21 8l-9-5-9 5v8l9 5 9-5zM3 8l9 5 9-5M12 13v8"/>'),
        list: IC('<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>'),
        doc: IC('<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8zM14 3v5h5M9 13h6M9 17h6"/>'),
        alert: IC('<path d="M12 3l10 18H2zM12 10v5M12 18h.01"/>'),
        bed: IC('<path d="M3 18v-8M3 14h18v4M21 14v-2a3 3 0 0 0-3-3h-7v5"/><circle cx="7" cy="11" r="1.5"/>'),
        heart: IC('<path d="M12 20s-8-5-8-11a4.5 4.5 0 0 1 8-2.5A4.5 4.5 0 0 1 20 9c0 6-8 11-8 11z"/>'),
        cal: IC('<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>'),
        stetho: IC('<path d="M6 3v6a4 4 0 0 0 8 0V3M10 13v2a4 4 0 0 0 8 0v-2"/><circle cx="18" cy="11" r="2"/>'),
    };
    // ---------------------------------------------------------------- insights helpers
    const PALETTE = ["#2c6bb3", "#e07a3a", "#228883", "#b9770e", "#8a4fd0", "#c4302b", "#2f9e5b", "#d6558b"];
    const LEVEL = { good: "#1a8a3a", warn: "#e68a00", bad: "#c4302b" };

    // Day / Week / Month switch: calls onChange(period) and returns { value }.
    function periodToggle(el, onChange, initial = "day") {
        const state = { value: initial };
        el.innerHTML = `<div class="seg-toggle">${[["day", "Today"], ["week", "This week"], ["month", "This month"]]
            .map(([k, l]) => `<button type="button" data-period="${k}" class="${k === initial ? "on" : ""}">${l}</button>`).join("")}</div>`;
        $$("[data-period]", el).forEach((b) => b.addEventListener("click", () => {
            state.value = b.dataset.period;
            $$("[data-period]", el).forEach((x) => x.classList.toggle("on", x === b));
            onChange(state.value);
        }));
        return state;
    }

    // Smooth curves whose stroke runs through the series colours left to right
    function smoothLine(id, labels, series) {
        const grad = (colors) => (c) => {
            const a = c.chart.chartArea;
            if (!a) return colors[0];
            const g = c.chart.ctx.createLinearGradient(a.left, 0, a.right, 0);
            colors.forEach((col, i) => g.addColorStop(colors.length === 1 ? 0 : i / (colors.length - 1), col));
            return g;
        };
        const fill = (color) => (c) => {
            const a = c.chart.chartArea;
            if (!a) return "transparent";
            const g = c.chart.ctx.createLinearGradient(0, a.top, 0, a.bottom);
            g.addColorStop(0, color + "55"); g.addColorStop(1, color + "00");
            return g;
        };
        chart(id, {
            type: "line",
            data: { labels, datasets: series.map((s) => ({
                label: s.label, data: s.values, tension: 0.45, borderWidth: 3, pointRadius: 0, pointHoverRadius: 6, fill: true,
                borderColor: grad(s.colors), backgroundColor: fill(s.colors[0]), pointBackgroundColor: s.colors[0],
            })) },
            options: { maintainAspectRatio: false, interaction: { mode: "index", intersect: false }, plugins: { legend: { display: series.length > 1, labels: { usePointStyle: true, boxWidth: 8 } } } },
        });
    }

    function countUp(el, to, ms = 700) {
        const target = Number(to) || 0, t0 = performance.now(), decimals = String(to).includes(".") ? 1 : 0;
        const tick = (t) => {
            const k = Math.min((t - t0) / ms, 1), e = 1 - Math.pow(1 - k, 3);
            el.textContent = (target * e).toLocaleString(undefined, { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
            if (k < 1) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
    }

    // Lively tiles: coloured accent, icon, number that counts up, soft lift on hover
    // A tile's trend over the period: a thin line with a soft fill, last point marked. No axes; the number is the reading.
    function spark(values) {
        const v = values.map((x) => Number(x) || 0);
        if (v.length < 2 || !v.some(Boolean)) return "";
        const max = Math.max(...v), W = 86, H = 34, x = (i) => (i * W) / (v.length - 1), y = (n) => H - 3 - (n / max) * (H - 6);
        const line = v.map((n, i) => `${i ? "L" : "M"}${x(i).toFixed(1)},${y(n).toFixed(1)}`).join("");
        return `<svg class="live__spark" viewBox="0 0 ${W} ${H}" aria-hidden="true"><path d="${line}L${W},${H}L0,${H}Z" fill="var(--c)" opacity=".10"/><path d="${line}" fill="none" stroke="var(--c)" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/><circle cx="${x(v.length - 1)}" cy="${y(v[v.length - 1])}" r="3" fill="var(--c)" stroke="#fff" stroke-width="2"/></svg>`;
    }

    function livelyTiles(el, items) {
        el.innerHTML = items.map((k, i) => `<div class="live${/^(0|KSh 0|KES 0|0\.0)$/.test(String(k.value).replace(/<[^>]+>.*$/, "").trim()) ? " live--zero" : ""}" ${k.onClick ? 'role="button" tabindex="0"' : ""} data-i="${i}" style="--c:${k.color || PALETTE[i % PALETTE.length]};animation-delay:${i * 60}ms">
            <div class="live__top"><span class="live__ico">${k.icon || ""}</span><span class="live__label" title="${esc(k.label)}">${esc(k.label)}</span></div>${k.spark ? spark(k.spark) : ""}
            <div class="live__num" ${typeof k.value === "number" || /^\d+(\.\d+)?$/.test(String(k.value)) ? `data-to="${esc(k.value)}"` : ""}>${typeof k.value === "number" || /^\d+(\.\d+)?$/.test(String(k.value)) ? "0" : k.value}</div>
            ${k.unit ? `<div class="live__unit">${k.unit}</div>` : ""}${k.onClick ? `<span class="live__hint"><span>${esc(k.hint || "Open")}</span><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></span>` : ""}</div>`).join("");
        $$(".live__num[data-to]", el).forEach((n) => countUp(n, n.dataset.to));
        $$(".live[data-i]", el).forEach((t) => {
            const k = items[Number(t.dataset.i)];
            if (!k.onClick) return;
            t.addEventListener("click", k.onClick);
            t.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); k.onClick(); } });
        });
    }

    // Ranked list with gradient bars (top diagnoses, most dispensed drugs)
    function ranked(el, rows, { format = num } = {}) {
        if (!rows.length) { el.innerHTML = empty("Nothing recorded in this period."); return; }
        const max = Math.max(...rows.map((r) => Number(r.value) || 0), 1);
        el.innerHTML = `<div class="rank">${rows.map((r, i) => `<div class="rank__row" style="--c:${PALETTE[i % PALETTE.length]}">
            <div class="rank__n">${i + 1}</div>
            <div><div class="rank__name"><span title="${esc(r.label)}">${esc(r.label)}</span>${r.sub ? `<span style="font-weight:400;color:var(--ink-mute)">${r.sub}</span>` : ""}</div>
            <div class="rank__lane"><div class="rank__fill" data-w="${(Number(r.value) || 0) / max * 100}"></div></div></div>
            <div class="rank__val">${format(r.value, r)}</div></div>`).join("")}</div>`;
        requestAnimationFrame(() => $$(".rank__fill", el).forEach((f) => (f.style.width = f.dataset.w + "%")));
    }


    // Printable documents (the #sheet-wrap pages): lay each A4 sheet out as a table whose footer is the letterhead footer,
    // so the footer repeats on every printed page, never overlaps the content and never adds a page of its own.
    (function paginate() {
        const wrap = document.getElementById("sheet-wrap");
        if (!wrap) return;
        const MM = 96 / 25.4;
        // a sheet that is only a little too long for one A4 page is scaled down a touch (never below 80%) so it prints on one page
        const fit = (sheet) => {
            const table = sheet.querySelector(":scope > .pgtable");
            if (!table) return;
            const box = table.querySelector(".fitbox"), foot = table.querySelector(".foot");
            const land = sheet.classList.contains("land");
            const room = ((land ? 186 : 273) - 4) * MM - (foot ? foot.getBoundingClientRect().height : 0) - 6 * MM;
            const keep = table.style.height;
            table.style.height = "auto"; box.style.zoom = "1";
            let h = box.getBoundingClientRect().height, z = 1;
            if (h > room) {
                for (const step of [0.95, 0.9, 0.85, 0.8]) {
                    box.style.zoom = String(step);
                    if (box.getBoundingClientRect().height <= room) { z = step; break; }
                    z = 0;
                }
                if (!z) box.style.zoom = "1";  // too long for one page: it runs on to a second, with the footer on each
            }
            table.style.height = keep;
        };
        const fix = () => {
            wrap.querySelectorAll(".sheet:not([data-paged])").forEach((sheet) => {
                sheet.dataset.paged = "1";
                const foot = sheet.querySelector(":scope > .foot");
                if (!foot) return;
                const table = document.createElement("table"); table.className = "pgtable";
                const cell = table.createTBody().insertRow().insertCell();
                const box = document.createElement("div"); box.className = "fitbox"; cell.appendChild(box);
                while (sheet.firstChild && sheet.firstChild !== foot) box.appendChild(sheet.firstChild);
                table.createTFoot().insertRow().insertCell().appendChild(foot);
                sheet.appendChild(table);
            });
            wrap.querySelectorAll(".sheet").forEach(fit);
        };
        new MutationObserver(fix).observe(wrap, { childList: true });
        window.Desk_refit = fix;
        window.addEventListener("load", () => setTimeout(fix, 150));
        fix();
    })();

    /* ---- Clinic Store stock beside medicines */
    const stockText = (n) => (n == null ? "" : n <= 0 ? "Out of stock" : `${Number(n).toLocaleString()} in stock`);
    const stockCls = (n) => (n == null ? "" : n <= 0 ? "out" : n < 10 ? "low" : "ok");
    const stockTag = (n) => (n == null ? "" : `<span class="stk ${stockCls(n)}">${stockText(n)}</span>`);
    const stockCache = {};
    async function loadStock(drugs) {
        const need = [...new Set(drugs.filter((d) => d && !(d in stockCache)))];
        if (need.length) { try { Object.assign(stockCache, await call("consultation.drug_stock", { drugs: JSON.stringify(need) }, { quiet: true })); } catch (e) { /* stock is a convenience */ }
            need.forEach((d) => { if (!(d in stockCache)) stockCache[d] = { stock: null, alternatives: [] }; });
        }
        return stockCache;
    }
    /* A medicine that is out of stock cannot be prescribed: say so and offer similar ones that are in stock. */
    function outOfStock(item, onChoose) {
        const alts = item.alternatives || [];
        const h = modal({
            title: `${item.item_name || item.name} is out of stock`,
            sub: "It cannot be prescribed until the Clinic Store has stock again.",
            body: alts.length
                ? `<div style="margin-bottom:8px;color:var(--ink-3)">Similar medicines that are in stock:</div>` + alts.map((a, i) => `<div class="linebox" style="cursor:pointer" data-alt="${i}"><div class="linebox__row"><b style="color:var(--ink)">${esc(a.item_name)}</b>${stockTag(a.stock)}</div>${Number(a.price) ? `<div class="printnote">KSh ${esc(a.price)}${Number(a.course_qty) > 1 ? " per dose of " + esc(a.course_qty) : ""}</div>` : ""}</div>`).join("")
                : `<p style="margin:0;color:var(--ink-3)">No similar medicine is in stock either. Choose another medicine or refer the patient.</p>`,
            foot: [{ label: "Close", onClick: (hh) => hh.close() }],
        });
        const root = h.el || document;
        root.querySelectorAll("[data-alt]").forEach((el) => el.addEventListener("click", () => { h.close(); onChoose(alts[Number(el.dataset.alt)]); }));
    }
    return { stockText, stockCls, stockTag, loadStock, outOfStock, stockCache, call, esc, $, $$, num, initials, timeOf, dateOf, duration, wait, waitClass, typeTag, pill, ageSex, empty, split, money,
        toast, shell, tabs, poll, kpis, hbars, chart, stackedDatasets, stackedOptions, COLORS, modal, field, read, suggest,
        banner, masters, facilityField, procedurePicker, pickPatient, REFRESH_ICON, cfg,
        PALETTE, LEVEL, ICO, periodToggle, smoothLine, countUp, livelyTiles, ranked };
})();
