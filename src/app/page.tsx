"use client";

import Link from "next/link";
import { motion } from "motion/react";
import { IconArrowUpRight, IconBolt, IconCalendarCheck, IconClipboardCheck, IconTool, IconActivity, IconBuildingFactory2 } from "@tabler/icons-react";
import { brand } from "@/lib/brand";
import { t } from "@/lib/i18n/en";
import { ScrambledText } from "@/components/reactbits/ScrambledText";
import { ThemeToggle } from "@/components/ui";
import { useEffect, useState } from "react";

export default function HomePage() {
  const [theme, setTheme] = useState("system");
  useEffect(() => { setTheme(document.documentElement.dataset.themeChoice || "system"); }, []);
  const changeTheme = (value: string) => {
    setTheme(value);
    document.documentElement.dataset.themeChoice = value;
    document.documentElement.dataset.theme = value === "dark" || (value === "system" && matchMedia("(prefers-color-scheme: dark)").matches) ? "dark" : "light";
    try { localStorage.setItem("equipexpert-theme", value); } catch { /* Theme remains active for this visit. */ }
  };
  return <main className="landing">
    <header className="landing-header">
      <Link href="/" className="brand-lockup"><span className="brand-symbol"><IconBuildingFactory2 size={22} /></span><span><b>{brand.name}</b><small>{brand.tagline}</small></span></Link>
      <div className="landing-actions"><ThemeToggle theme={theme} setTheme={changeTheme} /><Link href="/login" className="btn btn-primary">Log in <IconArrowUpRight size={17} /></Link></div>
    </header>
    <section className="hero">
      <div className="hero-copy">
        <motion.span className="eyebrow" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}><span className="eyebrow-dot" />{t("home.eyebrow")}</motion.span>
        <motion.h1 initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: .07 }}>{t("home.headline")}<br /><span>{t("home.headlineAccent")}</span></motion.h1>
        <p>{t("home.description")}</p>
        <Link className="btn btn-primary hero-cta" href="/login">{t("home.cta")} <IconArrowUpRight size={18} /></Link>
        <div className="hero-proof"><div className="proof-avatars"><span>AM</span><span>JL</span><span>SR</span></div><p>Designed for the people who keep things moving.</p></div>
      </div>
      <motion.div className="hero-visual" initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: .14 }}>
        <div className="visual-top"><span className="visual-dot" /> LIVE FACILITY OVERVIEW <span className="visual-date">TODAY · 08:42</span></div>
        <div className="visual-heading"><div><span className="muted">Good morning, Alex</span><h2><ScrambledText>Operations at a glance</ScrambledText></h2></div><span className="visual-shift">Day shift</span></div>
        <div className="visual-kpis"><div><span>Active assets</span><b>248</b><small className="positive">+4.8% this month</small></div><div><span>Open work orders</span><b>18</b><small className="warning">4 due today</small></div><div><span>Uptime</span><b>96.4%</b><small className="positive">+1.2% this week</small></div></div>
        <div className="visual-work"><div className="visual-work-title"><span>Priority work orders</span><span>View all <IconArrowUpRight size={13} /></span></div>
          {[["HP-02", "Hydraulic Press 02", "Quarterly inspection", "Due today", "amber"], ["CV-04", "Conveyor Line 4", "Replace drive belt", "In progress", "blue"], ["AC-A", "Air Compressor A", "Pressure fluctuation", "Critical", "red"]].map((item) => <div className="visual-row" key={item[0]}><span className="visual-asset">{item[0]}</span><span className="visual-order"><b>{item[1]}</b><small>{item[2]}</small></span><span className={`visual-status ${item[4]}`}>{item[3]}</span></div>)}
        </div>
        <div className="visual-foot"><span><IconActivity size={15} /> All systems monitored</span><span>Synced just now</span></div>
      </motion.div>
      <div className="hero-orb orb-one" /><div className="hero-orb orb-two" />
    </section>
    <section className="feature-strip" aria-label="Product features">
      {[{ icon: IconBolt, title: t("home.featureOne"), detail: "Surface risks and respond before production stops." }, { icon: IconCalendarCheck, title: t("home.featureTwo"), detail: "Turn routine care into a plan the whole team can follow." }, { icon: IconClipboardCheck, title: t("home.featureThree"), detail: "Keep tasks, equipment context, and updates in one place." }].map(({ icon: Icon, title, detail }, i) => <article key={title}><span className={`feature-icon feature-${i}`}><Icon size={20} /></span><div><h3>{title}</h3><p>{detail}</p></div></article>)}
    </section>
    <footer className="landing-footer"><span>{brand.name} <span aria-hidden="true">·</span> {brand.tagline}</span><span><IconTool size={15} /> Equipment care, made clear.</span></footer>
  </main>;
}
