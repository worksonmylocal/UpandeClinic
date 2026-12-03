/* Reports tab: every report in one list; Download asks for the filters then opens the report on the clinic letterhead */
(async function () {
    const { call, $, $$, esc, modal, empty } = Desk;
    await Desk.shell({
        page: "reports",
        eyebrow: "Northlake Medical Centre · Records",
        title: "Reports",
        sub: "Every clinic report, ready to download on the clinic letterhead",
        tools: '<button class="btn" id="rp-build">Build a report</button>',
    });

    const d = await call("reports.list_reports");
    const today = new Date();
    const iso = (x) => `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, "0")}-${String(x.getDate()).padStart(2, "0")}`;
    const defaults = {
        today: () => iso(today),
        month_start: () => iso(new Date(today.getFullYear(), today.getMonth(), 1)),
        months_ago_3: () => iso(new Date(today.getFullYear(), today.getMonth() - 3, today.getDate())),
        months_ago_24: () => iso(new Date(today.getFullYear() - 2, today.getMonth(), today.getDate())),
    };
    const groups = [...new Set(d.reports.map((r) => r.group))];
    $("#rp").innerHTML = d.reports.length ? groups.map((g) => `
        <div class="card" style="margin-bottom:18px"><div class="card__head"><h3>${esc(g)}</h3></div>
        <div class="tscroll"><table class="table" style="table-layout:fixed;width:100%"><tbody>
            ${d.reports.filter((r) => r.group === g).map((r) => `<tr>
                <td style="width:280px"><b>${esc(r.name)}</b></td>
                <td>${esc(r.description)}${r.wide ? ' <span class="pill mute">Landscape</span>' : ""}</td>
                <td style="width:200px;text-align:right">${r.saved ? `<button class="btn btn--link btn--sm" data-edit="${esc(r.name)}">Change</button> ` : ""}<button class="btn btn--primary btn--sm" data-dl="${esc(r.name)}">Download</button></td></tr>`).join("")}
        </tbody></table></div></div>`).join("") : empty("No reports are open to your role.");

    function fieldHtml(f) {
        const id = `data-f="${f.fieldname}"`;
        if (f.type === "date") return `<div class="field"><label>${esc(f.label)}</label><input type="date" ${id} value="${defaults[f.default] ? defaults[f.default]() : ""}"></div>`;
        if (f.type === "select") return `<div class="field"><label>${esc(f.label)}</label><select ${id}>${f.options.map((o) => `<option ${o === f.default ? "selected" : ""}>${esc(o)}</option>`).join("")}</select></div>`;
        if (f.type === "farm") return `<div class="field"><label>${esc(f.label)}</label><select ${id}><option value="">All farms</option>${d.farms.map((o) => `<option>${esc(o)}</option>`).join("")}</select></div>`;
        if (f.type === "check") return `<div class="field"><label><input type="checkbox" ${id}> ${esc(f.label)}</label></div>`;
        if (f.type === "int") return `<div class="field"><label>${esc(f.label)}</label><input type="number" min="0" ${id} value="${f.default ?? ""}"></div>`;
        return "";
    }

    $("#rp-build").addEventListener("click", () => builder());
    $$("[data-edit]").forEach((b) => b.addEventListener("click", async () => builder(await call("my_reports.get", { name: b.dataset.edit }))));

    // ---------------------------------------------------------------- build your own: which lab results to count, split how
    let opts;
    async function builder(saved) {
        opts = opts || await call("my_reports.options");
        const cfg = saved ? saved.config : { lines: [{ test: "", parameter: "" }], by: "" };
        const testOpts = (sel) => `<option value="">Choose a test…</option>${opts.tests.map((t) => `<option ${t.test === sel ? "selected" : ""}>${esc(t.test)}</option>`).join("")}`;
        const paramOpts = (test, sel) => {
            const t = opts.tests.find((x) => x.test === test);
            return `<option value="">Overall result</option>${(t ? t.parameters : []).map((p) => `<option ${p === sel ? "selected" : ""}>${esc(p)}</option>`).join("")}`;
        };
        const lineHtml = (l, i) => `<div class="rx-line" style="grid-template-columns:1fr 1fr 32px" data-line="${i}">
            <div class="field"><label>Test</label><select data-test>${testOpts(l.test)}</select></div>
            <div class="field"><label>Count the results of</label><select data-param>${paramOpts(l.test, l.parameter)}</select></div>
            <button class="iconx" data-del title="Remove this line" aria-label="Remove this line">×</button></div>`;
        const m = modal({
            title: saved ? `Change “${saved.title}”` : "Build a report",
            sub: "Pick the lab tests and results to count. It works out every result the lab gave; nothing has to be set up first.",
            size: "wide",
            body: `<div class="grid-2"><div class="field"><label>Name <span class="req">*</span></label><input id="b-title" value="${esc(saved ? saved.title : "")}" placeholder="e.g. Urine bacteria by age"></div>
                <div class="field"><label>Split the counts by</label><select id="b-by">${opts.splits.map((x) => `<option value="${x.key}" ${x.key === cfg.by ? "selected" : ""}>${esc(x.label)}</option>`).join("")}</select></div></div>
                <div class="field"><label>Note (optional)</label><input id="b-desc" value="${esc(saved ? saved.description || "" : "")}" placeholder="What it is for, e.g. for the MOH 706 return"></div>
                <div class="subhead">What to count</div>
                <div id="b-lines"></div>
                <button class="btn btn--sm" id="b-add" type="button">Add another test</button>
                <div class="subhead" style="margin-top:22px">Preview</div>
                <div class="att-filters" style="margin-bottom:12px"><div class="field"><label>From</label><input type="date" id="b-from" value="${defaults.month_start()}"></div>
                    <div class="field"><label>To</label><input type="date" id="b-to" value="${defaults.today()}"></div>
                    <button class="btn btn--sm" id="b-preview" type="button">Show the counts</button></div>
                <div id="b-out" class="tscroll"></div>
                ${opts.can_save ? "" : '<div class="printnote">You can preview; a doctor, lab technician or manager saves reports.</div>'}`,
            foot: [{ label: "Cancel" },
                ...(saved && opts.can_save ? [{ label: "Delete", cls: "btn--danger", onClick: async (hh) => {
                    if (!confirm(`Delete the report “${saved.title}”?`)) return;
                    await call("my_reports.delete", { name: saved.name }); hh.close(); location.reload();
                } }] : []),
                ...(opts.can_save ? [{ label: "Save report", cls: "btn--primary", onClick: async (hh) => {
                    const title = $("#b-title", m.body).value.trim();
                    if (!title) { Desk.toast("Give the report a name.", "warn"); return; }
                    await call("my_reports.save", { title, description: $("#b-desc", m.body).value.trim(), config: JSON.stringify(read()), name: saved ? saved.name : undefined });
                    hh.close(); location.reload();
                } }] : [])],
        });
        const read = () => ({
            by: $("#b-by", m.body).value,
            lines: $$("[data-line]", m.body).map((row) => ({ test: $("[data-test]", row).value, parameter: $("[data-param]", row).value })).filter((l) => l.test),
        });
        const draw = (lines) => {
            $("#b-lines", m.body).innerHTML = lines.map(lineHtml).join("");
            $$("[data-line]", m.body).forEach((row) => {
                $("[data-test]", row).addEventListener("change", (e) => { $("[data-param]", row).innerHTML = paramOpts(e.target.value, ""); });
                $("[data-del]", row).addEventListener("click", () => { row.remove(); if (!$("[data-line]", m.body)) draw([{ test: "", parameter: "" }]); });
            });
        };
        draw(cfg.lines.length ? cfg.lines : [{ test: "", parameter: "" }]);
        $("#b-add", m.body).addEventListener("click", () => {
            const lines = $$("[data-line]", m.body).map((row) => ({ test: $("[data-test]", row).value, parameter: $("[data-param]", row).value }));
            draw([...lines, { test: "", parameter: "" }]);
        });
        $("#b-preview", m.body).addEventListener("click", async () => {
            const c = read();
            if (!c.lines.length) { $("#b-out", m.body).innerHTML = empty("Choose a test to count."); return; }
            const r = await call("my_reports.preview", { config: JSON.stringify(c), filters: JSON.stringify({ from_date: $("#b-from", m.body).value, to_date: $("#b-to", m.body).value }) });
            const num = (col) => col.fieldtype === "Int";
            $("#b-out", m.body).innerHTML = r.rows.length ? `<table class="dtable"><thead><tr>${r.columns.map((col) => `<th class="${num(col) ? "num" : ""}">${esc(col.label)}</th>`).join("")}</tr></thead><tbody>
                ${r.rows.map((row) => `<tr${row.bold ? ' style="font-weight:600;color:var(--ink)"' : ""}>${r.columns.map((col) => `<td class="${num(col) ? "num" : ""}">${esc(row[col.fieldname] ?? "")}</td>`).join("")}</tr>`).join("")}</tbody></table>`
                : empty("No results in these dates.");
        });
    }

    $$("[data-dl]").forEach((b) => b.addEventListener("click", () => {
        const r = d.reports.find((x) => x.name === b.dataset.dl);
        const m = modal({
            title: r.name,
            sub: esc(r.description),
            body: `<div style="display:grid;grid-template-columns:1fr 1fr;gap:12px">${r.filters.map(fieldHtml).join("")}</div>
                <div class="printnote" style="margin-top:12px">The report opens on the clinic letterhead${r.wide ? ", in landscape because it is wide" : ""}. Choose <b>Save as PDF</b> to download it.</div>`,
            foot: [{ label: "Cancel" }, { label: "Download", cls: "btn--primary", onClick: (hh) => {
                const f = {};
                $$("[data-f]", m.body).forEach((i) => {
                    const v = i.type === "checkbox" ? (i.checked ? 1 : "") : i.value;
                    if (v !== "" && v != null) f[i.dataset.f] = v;
                });
                window.open(`/clinic/reportdoc?report=${encodeURIComponent(r.name)}&f=${encodeURIComponent(JSON.stringify(f))}`, "_blank");
                hh.close();
            } }],
        });
    }));
})();
