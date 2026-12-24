"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { IconArrowLeft, IconEye, IconEyeOff, IconTool } from "@tabler/icons-react";
import { FormEvent, useEffect, useState } from "react";
import { brand } from "@/lib/brand";
import { credentials, type Role } from "@/lib/data";
import { t } from "@/lib/i18n/en";
import { BorderGlow } from "@/components/reactbits/BorderGlow";
import { Button, ThemeToggle } from "@/components/ui";

const roles: Role[] = ["Admin", "Manager", "Technician", "Operator"];
const roleLogin: Record<Role, string> = { Admin: "admin", Manager: "manager", Technician: "technician", Operator: "operator" };

export default function LoginPage() {
  const router = useRouter();
  const [role, setRole] = useState<Role>("Admin");
  const [username, setUsername] = useState("admin");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [shake, setShake] = useState(false);
  const [lockedUntil, setLockedUntil] = useState(0);
  const [theme, setTheme] = useState("system");
  useEffect(() => {
    setTheme(document.documentElement.dataset.themeChoice || "system");
    try { const u = JSON.parse(localStorage.getItem("equipexpert-session") || "null"); if (u?.role) router.replace("/workspace"); } catch { /* Login remains available if session storage is malformed. */ }
    try { setLockedUntil(Number(localStorage.getItem("equipexpert-lockout") || "0")); } catch { setLockedUntil(0); }
  }, [router]);
  const changeTheme = (value: string) => {
    setTheme(value);
    document.documentElement.dataset.themeChoice = value;
    document.documentElement.dataset.theme = value === "dark" || (value === "system" && matchMedia("(prefers-color-scheme: dark)").matches) ? "dark" : "light";
    try { localStorage.setItem("equipexpert-theme", value); } catch { /* Theme remains active for this visit. */ }
  };
  const chooseRole = (nextRole: Role) => { setRole(nextRole); setUsername(roleLogin[nextRole]); setPassword(""); setError(""); };
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (Date.now() < lockedUntil) { setError(t("auth.lockout")); return; }
    const account = credentials[username.trim().toLowerCase()];
    if (!account || account.password !== password || account.role !== role) {
      setError(t("auth.wrongPassword"));
      setShake(true); window.setTimeout(() => setShake(false), 420);
      const attempts = Number(sessionStorage.getItem("equipexpert-attempts") || "0") + 1;
      if (attempts >= 5) {
        const until = Date.now() + 30_000;
        setLockedUntil(until);
        try { localStorage.setItem("equipexpert-lockout", String(until)); } catch { /* In-memory lockout remains active. */ }
        sessionStorage.setItem("equipexpert-attempts", "0");
        setError(t("auth.lockout"));
      } else sessionStorage.setItem("equipexpert-attempts", String(attempts));
      return;
    }
    try {
      localStorage.setItem("equipexpert-session", JSON.stringify({ username, name: account.name, role: account.role }));
      localStorage.removeItem("equipexpert-lockout");
      sessionStorage.removeItem("equipexpert-attempts");
    } catch {
      setError("Local storage is unavailable. Enable it to use the demo workspace.");
      return;
    }
    router.push("/workspace");
  };
  return <main className="login-page">
    <header className="login-top"><Link href="/" className="brand-lockup"><span className="brand-symbol"><IconTool size={20} /></span><span><b>{brand.name}</b><small>{brand.tagline}</small></span></Link><ThemeToggle theme={theme} setTheme={changeTheme} /></header>
    <div className="login-wrap">
      <BorderGlow className={`login-glow ${shake ? "shake" : ""}`}>
        <section className="login-card">
          <span className="login-icon"><IconTool size={22} /></span>
          <span className="eyebrow">WELCOME BACK</span>
          <h1>Sign in to your workspace</h1>
          <p className="login-subtitle">{t("app.demoLogin")}</p>
          <form onSubmit={submit}>
            <fieldset className="role-picker"><legend>Choose a role</legend>{roles.map((item) => <label key={item} className={role === item ? "role-option role-selected" : "role-option"}><input type="radio" name="role" value={item} checked={role === item} onChange={() => chooseRole(item)} /><span className="role-radio" /><span><b>{item}</b><small>{item === "Admin" ? "Full workspace access" : item === "Manager" ? "Manage work and operations" : item === "Technician" ? "Assigned work and inspections" : "Assets and service requests"}</small></span></label>)}</fieldset>
            <label className="form-label" htmlFor="username">{t("auth.username")}</label>
            <input className="field login-field" id="username" autoComplete="username" value={username} onChange={(e) => setUsername(e.target.value)} required />
            <label className="form-label" htmlFor="password">{t("auth.password")}</label>
            <div className="password-wrap"><input className="field login-field password-field" id="password" type={showPassword ? "text" : "password"} autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} required /><button className="password-toggle" type="button" aria-label={showPassword ? "Hide password" : "Show password"} onClick={() => setShowPassword(!showPassword)}>{showPassword ? <IconEyeOff size={18} /> : <IconEye size={18} />}</button></div>
            {error && <p className="form-error" role="alert">{error}</p>}
            <Button type="submit" className="login-submit" disabled={Date.now() < lockedUntil}>{t("auth.login")} <span aria-hidden="true">→</span></Button>
          </form>
          <div className="demo-account-note"><span className="demo-indicator" /> Demo environment · Changes stay in this browser</div>
        </section>
      </BorderGlow>
      <Link className="back-home" href="/"><IconArrowLeft size={16} /> Back to home</Link>
    </div>
  </main>;
}
