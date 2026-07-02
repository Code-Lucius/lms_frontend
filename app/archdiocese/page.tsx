"use client";

import { useState } from "react";
import { AppShell, NavSection } from "@/components/AppShell";
import { Badge, StatCard, Person, Lozenge } from "@/components/ui";
import { IconGrid, IconTree, IconCard, IconUsers, IconFolder, IconCalendar, IconUserPlus, IconChevron } from "@/components/icons";
import { Arch } from "@/components/icons";
import { hierarchy, subRows as seedSubs, parishioners, courseContent, examQ, childCount, initials, type Node, type SubRow } from "@/lib/data";

type View = "dash" | "hierarchy" | "subs" | "directory" | "content" | "exams" | "admins";
const CRUMBS: Record<View, string> = { dash: "Dashboard", hierarchy: "Hierarchy", subs: "Subscriptions", directory: "Student directory", content: "Content studio", exams: "Exam scheduler", admins: "Admins" };

export default function ArchdioceseApp() {
  const [view, setView] = useState<View>("dash");
  const [subs, setSubs] = useState<SubRow[]>(seedSubs);

  const nav: NavSection[] = [
    { label: "Oversight", items: [
      { key: "dash", label: "Dashboard", icon: <IconGrid /> },
      { key: "hierarchy", label: "Hierarchy", icon: <IconTree /> },
      { key: "subs", label: "Subscriptions", icon: <IconCard /> },
      { key: "directory", label: "Student directory", icon: <IconUsers /> },
    ] },
    { label: "Content", items: [
      { key: "content", label: "Content studio", icon: <IconFolder /> },
      { key: "exams", label: "Exam scheduler", icon: <IconCalendar /> },
    ] },
    { label: "People", items: [
      { key: "admins", label: "Admins", icon: <IconUserPlus /> },
    ] },
  ];

  return (
    <AppShell brandTitle="Archdiocese" brandSub="System admin" nav={nav} active={view} onSelect={(k) => setView(k as View)} who={{ name: "Msgr. Gabriel", role: "Archdiocese admin" }} crumb={CRUMBS[view]}>
      {view === "dash" && <Dash subs={subs} openSubs={() => setView("subs")} />}
      {view === "hierarchy" && <Hierarchy />}
      {view === "subs" && <Subs subs={subs} setSubs={setSubs} />}
      {view === "directory" && <Directory />}
      {view === "content" && <Content />}
      {view === "exams" && <Exams />}
      {view === "admins" && <Admins />}
    </AppShell>
  );
}

function Dash({ subs, openSubs }: { subs: SubRow[]; openSubs: () => void }) {
  const activeCount = subs.filter((r) => r.st === "active").length;
  return (
    <>
      <div className="page-head">
        <Arch width={92} height={20} style={{ marginBottom: 8 }} />
        <h1>Archdiocese overview</h1><p>The whole system at a glance &mdash; every region, deanery, and parish.</p>
      </div>
      <div className="stats">
        <StatCard lab="Parishioners" val="1,928" meta="across 6 parishes" />
        <StatCard lab="Active courses" val="2" meta="5 modules total" />
        <StatCard lab="Pending grading" val="3" meta="1 region awaiting" />
        <StatCard lab="Subscriptions" val={activeCount} un={`/ ${subs.length}`} meta="active parishes" />
      </div>
      <div className="grid-2">
        <div className="card panel">
          <h2>Parishes by subscription state</h2><div className="sub">Across the archdiocese</div>
          {([["Active", 2, "var(--sage)"], ["Expired", 1, "var(--wine)"], ["Suspended", 1, "var(--wine)"], ["Pending", 1, "var(--amber-ink)"]] as [string, number, string][]).map(([l, n, col]) => (
            <div key={l} style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 12 }}><div style={{ width: 8, height: 8, borderRadius: "50%", background: col }} /><span style={{ flex: 1, fontSize: 13.5 }}>{l}</span><b style={{ fontFamily: "Fraunces", fontSize: 16 }}>{n}</b></div>
          ))}
          <Lozenge style={{ margin: "6px 0 14px" }} />
          <button className="btn btn-ghost btn-sm" onClick={openSubs}>Open subscription manager</button>
        </div>
        <div className="card panel">
          <h2>Recent activity</h2><div className="sub">Last 24 hours</div>
          {[["Holy Cross", "388 parishioners migrated"], ["St. Brigid", "subscription expired"], ["Lagos Region", "12 exercises graded"], ["Foundations", "Module 2 exam window opened"]].map(([a, b], i) => (
            <div key={i} style={{ display: "flex", gap: 12, padding: "10px 0", borderBottom: "1px solid var(--border)", fontSize: 13 }}><div style={{ width: 6, height: 6, borderRadius: "50%", background: "var(--brass)", marginTop: 7 }} /><div><b>{a}</b> &mdash; <span className="muted">{b}</span></div></div>
          ))}
        </div>
      </div>
    </>
  );
}

function TreeNode({ node, depth }: { node: Node; depth: number }) {
  const [open, setOpen] = useState(depth < 1);
  const hasKids = !!node.children?.length;
  return (
    <div className="tree-node">
      <div className={`tree-row${open ? " open" : ""}`} onClick={hasKids ? () => setOpen((o) => !o) : undefined} style={hasKids ? undefined : { cursor: "default" }}>
        {hasKids ? <IconChevron className="chev" width={16} height={16} /> : <span style={{ width: 16 }} />}
        <span className="kind">{node.kind}</span><span className="label">{node.label}</span>
        <span className="spacer" />
        {node.kind === "Parish"
          ? <><span className="slug-tag">/{node.slug}</span> <Badge state={node.sub!} /> <span className="count">{node.count}</span></>
          : <span className="count">{childCount(node)}</span>}
      </div>
      {hasKids && open ? <div className="tree-children">{node.children!.map((ch, i) => <TreeNode key={i} node={ch} depth={depth + 1} />)}</div> : null}
    </div>
  );
}

function Hierarchy() {
  return (
    <>
      <div className="page-head"><h1>Hierarchy</h1><p>Browse the archdiocese top-down: Region &rarr; Deanery &rarr; Parish, each with its live subscription state.</p></div>
      <div className="card panel">{hierarchy.map((n, i) => <TreeNode key={i} node={n} depth={0} />)}</div>
    </>
  );
}

function Subs({ subs, setSubs }: { subs: SubRow[]; setSubs: (s: SubRow[]) => void }) {
  function toggle(i: number, activate: boolean) {
    setSubs(subs.map((r, idx) => (idx === i ? { ...r, st: activate ? "active" : "suspended" } : r)));
  }
  return (
    <>
      <div className="page-head"><h1>Subscription manager</h1><p>Activate, renew, or suspend a parish. Suspended or expired parishes block their parishioners from content.</p></div>
      <div className="card panel">
        <table className="tbl"><thead><tr><th>Parish</th><th>Slug</th><th>Status</th><th>Start</th><th>Renews</th><th>Tier</th><th></th></tr></thead>
          <tbody>
            {subs.map((r, i) => (
              <tr key={i}>
                <td className="fw6">{r.p}</td><td><span className="slug-tag">/{r.slug}</span></td>
                <td><Badge state={r.st} /></td><td className="muted">{r.start}</td><td className="muted">{r.end}</td><td className="muted">{r.tier}</td>
                <td className="right">{r.st === "active"
                  ? <button className="btn btn-ghost btn-sm" onClick={() => toggle(i, false)}>Suspend</button>
                  : <button className="btn btn-brass btn-sm" onClick={() => toggle(i, true)}>Activate</button>}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}

function Directory() {
  const [path, setPath] = useState<number[]>([]);
  let cursor: Node[] = hierarchy;
  const labels: string[] = [];
  for (const idx of path) { labels.push(cursor[idx].label); cursor = cursor[idx].children ?? []; }
  const atParish = path.length === 3;
  const crumbs = (
    <div className="dir-crumbs">
      <button onClick={() => setPath([])}>Archdiocese</button>
      {labels.map((l, i) => (<span key={i}><span className="sep"> &rsaquo; </span><button onClick={() => setPath(path.slice(0, i + 1))}>{l}</button></span>))}
    </div>
  );

  return (
    <>
      <div className="page-head"><h1>Student directory</h1><p>Browse parishioners grouped by Region &rarr; Deanery &rarr; Parish. Drill down to a parish to see its members.</p></div>
      {crumbs}
      {atParish ? (
        <div className="card panel"><h2 style={{ fontSize: 17 }}>Parishioners</h2><div className="sub">{labels[labels.length - 1]}</div>
          <table className="tbl"><thead><tr><th>Parishioner</th><th>Enrolment</th><th>Status</th></tr></thead>
            <tbody>{parishioners.map((p, i) => (<tr key={i}><td><Person name={p.n} email={p.e} /></td><td className="muted">{p.en}</td><td><Badge state={p.st} /></td></tr>))}</tbody>
          </table>
        </div>
      ) : (
        <div className="dir-grid">
          {cursor.map((n, i) => (
            <button className="dir-tile" key={i} onClick={() => setPath([...path, i])}>
              <span className="k">{n.kind}</span><span className="l">{n.label}</span>
              <span className="m">{n.kind === "Parish" ? n.count : childCount(n)}</span>
              {n.kind === "Parish" ? <Badge state={n.sub!} /> : null}
            </button>
          ))}
        </div>
      )}
    </>
  );
}

function Content() {
  const topics = courseContent[0].topics;
  return (
    <>
      <div className="page-head"><h1>Content studio</h1><p>The course hierarchy: Course &rarr; Module &rarr; Topic &rarr; Material, plus exercises and exam questions.</p></div>
      <div className="grid-2">
        <div>
          <div className="card panel" style={{ marginBottom: 18 }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}><div><h2>Foundations of Catechesis</h2><div className="sub" style={{ margin: 0 }}>Course &middot; 3 modules &middot; Catechetical Office</div></div><button className="btn btn-ghost btn-sm">+ Add module</button></div>
          </div>
          <div className="topic">
            <div className="th"><span className="kind" style={{ fontSize: 10, letterSpacing: ".1em", textTransform: "uppercase", color: "var(--brass)", fontWeight: 600 }}>Module 2</span><span className="tn">The Sacraments</span><span className="tc">Pass 70%</span></div>
            {topics.map((tp, ti) => (
              <div key={ti} style={{ borderTop: "1px solid var(--border)" }}>
                <div className="matrow" style={{ background: "var(--limestone)" }}><IconFolder width={14} height={14} style={{ color: "var(--brass)" }} /><span className="mname">{tp.t}</span><span className="open">+ Material</span></div>
                {tp.mats.map((m, mi) => (<div className="matrow" key={mi}><span className={`mtype ${m.ty}`}>{m.ty}</span><span className="mname" style={{ fontWeight: 400 }}>{m.n}</span><span className="tc faint" style={{ fontSize: 12 }}>{m.len}</span></div>))}
              </div>
            ))}
          </div>
        </div>
        <div>
          <div className="card panel" style={{ marginBottom: 18 }}>
            <h2>Exam questions</h2><div className="sub">Module 2 &middot; The Sacraments &middot; {examQ.length} questions</div>
            {examQ.slice(0, 3).map((q, i) => (<div className="modrow" key={i}><div style={{ flex: 1, paddingRight: 10 }}><span className="mn" style={{ fontWeight: 500, fontSize: 13 }}>{i + 1}. {q.t}</span><div className="pm">{q.opts.length} options &middot; {q.m} marks &middot; auto-graded</div></div></div>))}
            <button className="btn btn-ghost btn-sm" style={{ marginTop: 12 }}>+ Add exam question</button>
          </div>
          <div className="card panel">
            <h2>Quick create</h2><div className="sub">Build the hierarchy from the top</div>
            <div className="field"><label>New course name</label><input placeholder="e.g. Sacred Scripture II" /></div>
            <div className="field"><label>Module pass mark (%)</label><input type="number" defaultValue={70} /></div>
            <button className="btn btn-primary btn-sm">Create course</button>
          </div>
        </div>
      </div>
    </>
  );
}

function Exams() {
  const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  return (
    <>
      <div className="page-head"><div className="eyebrow" style={{ color: "var(--amber-ink)" }}>Planned module &middot; ready for the API</div><h1>Exam scheduler</h1><p>Assign exam days and time windows per module. Outside the window, the backend rejects all attempts.</p></div>
      <div className="grid-2">
        <div className="card panel">
          <h2>June 2026</h2><div className="sub">Module 2 &middot; The Sacraments</div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(7,1fr)", gap: 6, marginTop: 6 }}>
            {days.map((d) => <div key={d} style={{ textAlign: "center", fontSize: 10, letterSpacing: ".08em", color: "var(--faint)", fontWeight: 600 }}>{d}</div>)}
            {Array.from({ length: 30 }, (_, i) => {
              const day = i + 1; const sel = [13, 20].includes(day);
              return <div key={day} style={{ aspectRatio: "1", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 13, borderRadius: 9, border: `1px solid ${sel ? "var(--plum)" : "var(--border)"}`, background: sel ? "var(--plum)" : "#fff", color: sel ? "#fff" : "var(--ink)", cursor: "pointer", fontWeight: sel ? 600 : 400 }}>{day}</div>;
            })}
          </div>
        </div>
        <div className="card panel">
          <h2>Window for 13 June</h2><div className="sub">Selected exam day</div>
          <div style={{ display: "flex", gap: 12 }}><div className="field" style={{ flex: 1 }}><label>Opens</label><input type="time" defaultValue="09:00" /></div><div className="field" style={{ flex: 1 }}><label>Closes</label><input type="time" defaultValue="12:00" /></div></div>
          <div className="field"><label style={{ display: "flex", alignItems: "center", gap: 8, cursor: "pointer" }}><input type="checkbox" defaultChecked style={{ width: "auto" }} /> Allow multiple attempts within the window</label></div>
          <div style={{ background: "var(--amber-soft)", color: "var(--amber-ink)", borderRadius: 11, padding: "12px 14px", fontSize: 12.5, marginBottom: 16 }}>Endpoints under <code>schedule-exam-window</code> are marked PLANNED in the PRD &mdash; wire these controls when the backend ships.</div>
          <button className="btn btn-primary btn-sm">Save exam window</button>
        </div>
      </div>
    </>
  );
}

function Admins() {
  const admins = [
    { n: "Msgr. Gabriel", e: "gabriel@archdiocese.org", scope: "Archdiocese", type: "academic" },
    { n: "Fr. Emeka", e: "emeka@archdiocese.org", scope: "Lagos Region", type: "academic" },
    { n: "Sr. Cecilia", e: "cecilia@archdiocese.org", scope: "Ikeja Deanery", type: "\u2014" },
    { n: "Fr. Banjo", e: "banjo@archdiocese.org", scope: "Ibadan Region", type: "academic" },
  ];
  return (
    <>
      <div className="page-head"><h1>Admins</h1><p>Create and manage archdiocese, region, and deanery admins. The academic / other distinction is recorded for when permissions are finalised.</p></div>
      <div className="grid-2">
        <div className="card panel">
          <h2 style={{ fontSize: 17 }}>All admins</h2><div className="sub">{admins.length} accounts</div>
          <table className="tbl"><thead><tr><th>Admin</th><th>Scope</th><th>Type</th></tr></thead>
            <tbody>{admins.map((a) => (<tr key={a.e}><td><Person name={a.n} email={a.e} /></td><td className="muted">{a.scope}</td><td><span className="slug-tag">{a.type}</span></td></tr>))}</tbody>
          </table>
        </div>
        <div className="card panel">
          <h2 style={{ fontSize: 17 }}>Create admin</h2><div className="sub">Assign a scope and type</div>
          <div className="field"><label>Full name</label><input placeholder="e.g. Fr. Thomas" /></div>
          <div className="field"><label>Email</label><input type="email" placeholder="name@archdiocese.org" /></div>
          <div style={{ display: "flex", gap: 12 }}>
            <div className="field" style={{ flex: 1 }}><label>Role</label><select><option>Region admin</option><option>Deanery admin</option><option>Archdiocese admin</option></select></div>
            <div className="field" style={{ flex: 1 }}><label>Type</label><select><option>academic</option><option>other</option></select></div>
          </div>
          <button className="btn btn-primary btn-sm">Create &amp; send invite</button>
        </div>
      </div>
    </>
  );
}
