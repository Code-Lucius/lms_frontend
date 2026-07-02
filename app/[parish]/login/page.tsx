"use client";

import { useRouter } from "next/navigation";
import Link from "next/link";
import { Arch } from "@/components/icons";
import { subRows } from "@/lib/data";

export default function LoginPage({ params }: { params: { parish: string } }) {
  const router = useRouter();
  const row = subRows.find((r) => r.slug === params.parish);
  const parishName = row ? row.p : "Parish of St. Peter";

  function signIn(e: React.FormEvent) {
    e.preventDefault();
    router.push("/parishioner");
  }

  return (
    <section className="screen active">
      <div id="login-bg">
        <div className="login-card">
          <Arch style={{ margin: "-2px auto 0" }} />
          <div className="crest">&#10013;</div>
          <h1 className="parish-name">{parishName}</h1>
          <div className="parish-sub">Archdiocese Learning Management System</div>
          <div className="slug-chip">&#128205; yourdomain.org / <b>{params.parish}</b> / login</div>
          <form onSubmit={signIn}>
            <div className="field">
              <label>Email address</label>
              <input type="email" defaultValue="maria.okonkwo@stpeter.org" autoComplete="email" />
            </div>
            <div className="field" style={{ marginBottom: 10 }}>
              <label>Password</label>
              <input type="password" defaultValue="passwordpassword" autoComplete="current-password" />
            </div>
            <div style={{ textAlign: "right", marginBottom: 18 }}>
              <a href="#" onClick={(e) => e.preventDefault()} style={{ fontSize: 12.5, color: "var(--plum)", textDecoration: "none", fontWeight: 600 }}>Forgot password?</a>
            </div>
            <button type="submit" className="btn btn-primary" style={{ width: "100%" }}>Sign in to your parish</button>
          </form>
          <div className="login-foot">New here? Your parish admin sends a verification link to <Link href={`/${params.parish}/set-password`}>set your password</Link>.</div>
          <div className="role-links">
            <Link href="/parish-admin">Parish admin &rarr;</Link>
            <Link href="/region-admin">Region admin &rarr;</Link>
            <Link href="/deanery-admin">Deanery admin &rarr;</Link>
            <Link href="/archdiocese">Archdiocese admin &rarr;</Link>
          </div>
        </div>
      </div>
    </section>
  );
}
