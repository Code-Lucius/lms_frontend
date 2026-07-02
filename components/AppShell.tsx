"use client";

import { ReactNode } from "react";
import Link from "next/link";

export type NavItem = { key: string; label: string; icon: ReactNode };
export type NavSection = { label?: string; items: NavItem[] };

export function AppShell({
  brandTitle,
  brandSub,
  nav,
  active,
  onSelect,
  who,
  crumb,
  children,
}: {
  brandTitle: string;
  brandSub: string;
  nav: NavSection[];
  active: string;
  onSelect: (key: string) => void;
  who: { name: string; role: string };
  crumb: string;
  children: ReactNode;
}) {
  const whoInitials = who.name.split(" ").slice(0, 2).map((x) => x[0]).join("").toUpperCase();
  return (
    <div className="shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="mk">&#10013;</div>
          <div className="nm">{brandTitle}<small>{brandSub}</small></div>
        </div>
        {nav.map((section, si) => (
          <div key={si}>
            {section.label ? <div className="nav-label" style={si === 0 ? { paddingTop: 4 } : undefined}>{section.label}</div> : null}
            {section.items.map((item) => (
              <button
                key={item.key}
                className={`nav-item${active === item.key ? " on" : ""}`}
                aria-current={active === item.key ? "page" : undefined}
                onClick={() => onSelect(item.key)}
              >
                <span className="ic" aria-hidden>{item.icon}</span>
                <span>{item.label}</span>
              </button>
            ))}
          </div>
        ))}
        <div className="who">
          <div className="av">{whoInitials}</div>
          <div><div className="nm">{who.name}</div><div className="rl">{who.role}</div></div>
        </div>
      </aside>
      <div className="main">
        <div className="topbar">
          <div className="ttl"><b>{crumb}</b></div>
          <div className="spacer" />
          <Link className="btn btn-ghost btn-sm" href="/stpeter/login">Sign out</Link>
        </div>
        <div className="content">{children}</div>
      </div>
    </div>
  );
}
