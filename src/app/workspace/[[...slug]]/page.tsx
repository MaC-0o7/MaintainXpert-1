"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import {
  IconActivity, IconAlertTriangle, IconBell, IconBox, IconCalendarEvent, IconChartBar,
  IconChevronDown, IconClipboardCheck, IconClock, IconDashboard, IconDownload, IconFilter,
  IconGauge, IconMenu2, IconPackage, IconPlus, IconQrcode, IconRefresh, IconSearch,
  IconSettings, IconTool, IconUsers, IconX, IconBuildingFactory2, IconCheck, IconLayoutKanban,
  IconTable, IconArrowUpRight, IconSun, IconMoon, IconDeviceDesktop, IconCircleCheck,
} from "@tabler/icons-react";
import { usePathname, useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useState, type FormEvent, type ReactNode } from "react";
import { QRCodeSVG } from "qrcode.react";
import { toast } from "sonner";
import { brand } from "@/lib/brand";
import { canAccess, demoRepository, seedData, type Asset, type DemoData, type ModuleName, type Part, type Role, type Schedule, type WorkOrder, type WorkStatus } from "@/lib/data";
import { t } from "@/lib/i18n/en";
import { usePermission } from "@/lib/hooks";
import { LatticeLoader } from "@/components/reactbits/LatticeLoader";
import { BorderGlow } from "@/components/reactbits/BorderGlow";
import {
  Badge, Button, Card, DatePicker, Dialog, Drawer, EmptyState, IconButton, Input,
  Menu, Pagination, PriorityBadge, Select, StatusBadge, Table, Tabs, Textarea, ThemeToggle, Timeline,
} from "@/components/ui";
import { Toaster } from "sonner";

const Charts = dynamic(() => import("@/components/DashboardCharts").then((mod) => mod.DowntimeChart), { ssr: false, loading: () => <div className="chart-loading">Preparing trend…</div> });
const StatusChart = dynamic(() => import("@/components/DashboardCharts").then((mod) => mod.WorkStatusChart), { ssr: false, loading: () => <div className="chart-loading">Preparing chart…</div> });

const modules: { name: ModuleName; slug: string; icon: typeof IconDashboard; group: string }[] = [
  { name: "Dashboard", slug: "dashboard", icon: IconDashboard, group: "Overview" },
  { name: "Assets", slug: "assets", icon: IconGauge, group: "Manage" },
  { name: "Work Orders", slug: "work-orders", icon: IconClipboardCheck, group: "Manage" },
  { name: "Preventive Maintenance", slug: "preventive-maintenance", icon: IconCalendarEvent, group: "Manage" },
  { name: "Inspections", slug: "inspections", icon: IconCircleCheck, group: "Manage" },
  { name: "Spare Parts", slug: "spare-parts", icon: IconPackage, group: "Manage" },
  { name: "Downtime", slug: "downtime", icon: IconClock, group: "Insights" },
  { name: "Alerts", slug: "alerts", icon: IconBell, group: "Insights" },
  { name: "Reports", slug: "reports", icon: IconChartBar, group: "Insights" },
  { name: "Users & Roles", slug: "users-roles", icon: IconUsers, group: "Admin" },
  { name: "Settings", slug: "settings", icon: IconSettings, group: "Admin" },
];
const moduleForSlug = (slug: string | undefined) => modules.find((item) => item.slug === slug)?.name || "Dashboard";
const orderStatuses: WorkStatus[] = ["Open", "In progress", "On hold", "Completed"];
const statusLabel = (value: string) => value === "In progress" ? t("common.inProgress") : value === "On hold" ? t("common.onHold") : value === "Completed" ? t("common.completed") : value === "Open" ? t("common.open") : value;
const currentDate = () => new Date().toISOString().slice(0, 10);

type Session = { username: string; name: string; role: Role };
type FieldDef = { key: string; label: string; type?: string; required?: boolean; options?: string[] };

export default function WorkspacePage() {
  const router = useRouter();
  const pathname = usePathname();
  const activeModule = moduleForSlug(pathname.split("/").filter(Boolean).at(-1));
  const [session, setSession] = useState<Session | null>(null);
  const [data, setData] = useState<DemoData>(seedData);
  const [ready, setReady] = useState(false);
  const [loading, setLoading] = useState(false);
  const [query, setQuery] = useState("");
  const [mobileNav, setMobileNav] = useState(false);
  const [theme, setTheme] = useState("system");
  const [addOpen, setAddOpen] = useState(false);
  const [resetOpen, setResetOpen] = useState(false);
  const [selectedAsset, setSelectedAsset] = useState<Asset | null>(null);
  const [assetTab, setAssetTab] = useState("Overview");
  const [view, setView] = useState("Table");
  const [filter, setFilter] = useState("All");
  const [page, setPage] = useState(1);
  const allowed = usePermission(session?.role || null);

  useEffect(() => {
    try {
      const stored = localStorage.getItem("equipexpert-session");
      if (!stored) { router.replace("/login"); return; }
      setSession(JSON.parse(stored) as Session);
      setData(demoRepository.load());
      setTheme(document.documentElement.dataset.themeChoice || "system");
      setReady(true);
    } catch {
      localStorage.removeItem("equipexpert-session");
      router.replace("/login");
    }
  }, [router]);
  useEffect(() => {
    if (!ready) return;
    const timer = window.setTimeout(() => demoRepository.save(data), 220);
    return () => window.clearTimeout(timer);
  }, [data, ready]);
  useEffect(() => {
    if (!ready) return;
    setLoading(true);
    const timer = window.setTimeout(() => setLoading(false), 260);
    return () => window.clearTimeout(timer);
  }, [activeModule, ready]);

  const navigate = (module: ModuleName) => {
    const item = modules.find((entry) => entry.name === module);
    if (item) { router.push(`/workspace/${item.slug}`); setMobileNav(false); setQuery(""); setFilter("All"); }
  };
  const signOut = () => {
    try { localStorage.removeItem("equipexpert-session"); } catch { /* Session expires on route transition regardless. */ }
    setSession(null);
    router.replace("/login");
  };
  const changeTheme = (value: string) => {
    setTheme(value);
    document.documentElement.dataset.themeChoice = value;
    document.documentElement.dataset.theme = value === "dark" || (value === "system" && matchMedia("(prefers-color-scheme: dark)").matches) ? "dark" : "light";
    try { localStorage.setItem("equipexpert-theme", value); } catch { toast.error("Could not save the theme preference."); }
  };
  const updateData = useCallback((update: (previous: DemoData) => DemoData) => setData((previous) => update(previous)), []);
  const openCreate = () => { setAddOpen(true); };
  const addRecord = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const get = (key: string) => String(form.get(key) || "").trim();
    const id = `${activeModule === "Assets" ? "AST" : activeModule === "Work Orders" ? "WO" : activeModule === "Preventive Maintenance" ? "PM" : activeModule === "Spare Parts" ? "PT" : activeModule === "Downtime" ? "DT" : activeModule === "Users & Roles" ? "USR" : "IN"}-${String(Date.now()).slice(-5)}`;
    if (activeModule === "Assets") {
      const asset: Asset = { id, name: get("name"), tag: get("tag"), category: get("category"), plant: get("plant"), area: get("area"), manufacturer: get("manufacturer"), model: get("model"), serial: get("serial"), installDate: get("installDate") || currentDate(), status: "Operational", criticality: get("criticality") as Asset["criticality"], meter: Number(get("meter") || 0) };
      updateData((p) => ({ ...p, assets: [asset, ...p.assets] }));
    } else if (activeModule === "Work Orders") {
      const order: WorkOrder = { id, title: get("title"), asset: get("asset"), type: session?.role === "Operator" ? "Corrective" : get("type") as WorkOrder["type"], priority: get("priority") as WorkOrder["priority"], status: "Open", assignee: session?.role === "Operator" ? session.name : get("assignee"), dueDate: get("dueDate") || currentDate(), estimatedHours: Number(get("estimatedHours") || 1), actualHours: 0, partsUsed: [], comments: [], createdBy: session?.name };
      updateData((p) => ({ ...p, workOrders: [order, ...p.workOrders] }));
    } else if (activeModule === "Preventive Maintenance") {
      const schedule: Schedule = { id, title: get("title"), asset: get("asset"), frequency: get("frequency"), nextDate: get("nextDate") || currentDate(), type: get("scheduleType") as Schedule["type"], status: "Scheduled" };
      updateData((p) => ({ ...p, schedules: [schedule, ...p.schedules] }));
    } else if (activeModule === "Spare Parts") {
      const part: Part = { id, name: get("name"), sku: get("sku"), stock: Number(get("stock")), minimum: Number(get("minimum")), unitCost: Number(get("unitCost")), location: get("location") };
      updateData((p) => ({ ...p, parts: [part, ...p.parts] }));
    } else if (activeModule === "Downtime") {
      const event = { id, asset: get("asset"), cause: get("cause"), start: `${get("date") || currentDate()}T${get("time") || "08:00"}`, end: "" };
      updateData((p) => ({ ...p, downtime: [event, ...p.downtime] }));
    } else if (activeModule === "Users & Roles") {
      const role = get("role") as Role;
      updateData((p) => ({ ...p, users: [...p.users, { id, name: get("name"), username: get("username"), role }] }));
    } else if (activeModule === "Inspections") {
      const fail = get("result") === "Fail";
      if (fail) {
        const order: WorkOrder = { id: `WO-${String(Date.now()).slice(-5)}`, title: `Corrective action: ${get("title")}`, asset: get("asset"), type: "Corrective", priority: "High", status: "Open", assignee: session?.name || "Unassigned", dueDate: currentDate(), estimatedHours: 1, actualHours: 0, partsUsed: [], comments: [get("notes")] };
        updateData((p) => ({ ...p, workOrders: [order, ...p.workOrders] }));
        toast.success("Failed check logged and corrective work order created.");
      } else toast.success("Inspection result recorded.");
    }
    setAddOpen(false);
    if (activeModule !== "Inspections") toast.success(`${activeModule === "Work Orders" ? "Work order" : activeModule.slice(0, -1)} added.`);
  };

  if (!session || !ready) return <main className="workspace-loading"><LatticeLoader /></main>;
  const canCreate = allowed(activeModule, "create");
  const navForRole = modules.filter((item) => canAccess(session.role, item.name));
  if (!allowed(activeModule)) return <div className="workspace-shell"><WorkspaceNav active="Dashboard" role={session.role} modules={navForRole} onNavigate={navigate} onSignOut={signOut} mobile={mobileNav} setMobile={setMobileNav} /><main className="workspace-main"><TopBar title={activeModule} query={query} setQuery={setQuery} session={session} count={data.alerts.filter((item) => !item.read).length} onAlerts={() => navigate("Alerts")} onSignOut={signOut} onMobile={() => setMobileNav(true)} /><div className="page-content"><Card className="no-access"><IconAlertTriangle size={24} /><h2>{t("common.noAccess")}</h2><Button onClick={() => navigate("Dashboard")}>Return to dashboard</Button></Card></div></main><Toaster position="bottom-right" richColors /></div>;

  return <div className="workspace-shell">
    <WorkspaceNav active={activeModule} role={session.role} modules={navForRole} onNavigate={navigate} onSignOut={signOut} mobile={mobileNav} setMobile={setMobileNav} />
    <main className="workspace-main">
      <TopBar title={activeModule} query={query} setQuery={setQuery} session={session} count={data.alerts.filter((item) => !item.read).length} onAlerts={() => navigate("Alerts")} onSignOut={signOut} onMobile={() => setMobileNav(true)} />
      <AnimatePresence mode="wait">
        <motion.div key={activeModule} className="page-content" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: .15 }}>
          <div className="page-header"><div><div className="breadcrumb">Workspace <span>/</span> {activeModule}</div><h1>{activeModule}</h1><p>{getDescription(activeModule)}</p></div><div className="page-actions">
            {activeModule === "Work Orders" && <div className="view-toggle"><button className={view === "Table" ? "active" : ""} onClick={() => setView("Table")} aria-label="Table view"><IconTable size={17} /></button><button className={view === "Kanban" ? "active" : ""} onClick={() => setView("Kanban")} aria-label="Kanban view"><IconLayoutKanban size={18} /></button></div>}
            {canCreate && ["Assets", "Work Orders", "Preventive Maintenance", "Inspections", "Spare Parts", "Downtime", "Users & Roles"].includes(activeModule) && <Button onClick={openCreate}><IconPlus size={17} /> {getCreateLabel(activeModule)}</Button>}
            {activeModule === "Reports" && canAccess(session.role, "Reports", "export") && <Button variant="secondary" onClick={() => exportCsv(data, filter)}><IconDownload size={17} /> Export CSV</Button>}
          </div></div>
          {loading ? <div className="delayed-loader"><LatticeLoader /></div> :
            activeModule === "Dashboard" ? <Dashboard data={data} go={navigate} /> :
            activeModule === "Settings" ? <Settings data={data} updateData={updateData} theme={theme} setTheme={changeTheme} resetOpen={() => setResetOpen(true)} canEdit={session.role === "Admin"} /> :
            <ModuleView module={activeModule} data={data} query={query} setQuery={setQuery} filter={filter} setFilter={setFilter} page={page} setPage={setPage} view={view} setView={setView} updateData={updateData} openCreate={openCreate} onSelectAsset={(asset) => setSelectedAsset(asset)} session={session} />}
        </motion.div>
      </AnimatePresence>
    </main>
    <Dialog open={addOpen} onClose={() => setAddOpen(false)} title={getCreateLabel(activeModule)}>
      <CreateForm module={activeModule} data={data} onSubmit={addRecord} onCancel={() => setAddOpen(false)} />
    </Dialog>
    <Dialog open={Boolean(selectedAsset)} onClose={() => setSelectedAsset(null)} title={selectedAsset?.name || "Asset details"}>
      {selectedAsset && <div className="asset-detail"><Tabs value={assetTab} options={["Overview", "History", "Documents", "Parts"]} onChange={setAssetTab} />
        {assetTab === "Overview" ? <div className="asset-overview"><div className="asset-qr"><QRCodeSVG value={`EquipExpert:${selectedAsset.id}`} size={120} /><span>{selectedAsset.tag}</span><Button variant="secondary" onClick={() => window.print()}><IconQrcode size={16} /> Print tag</Button></div><div className="asset-facts">{[["Asset ID", selectedAsset.id], ["Category", selectedAsset.category], ["Plant / Area", `${selectedAsset.plant} · ${selectedAsset.area}`], ["Manufacturer", selectedAsset.manufacturer], ["Model", selectedAsset.model], ["Serial number", selectedAsset.serial], ["Install date", selectedAsset.installDate], ["Meter reading", `${selectedAsset.meter.toLocaleString()} hrs`]].map(([label, value]) => <div key={label}><span>{label}</span><b>{value}</b></div>)}</div><StatusBadge>{selectedAsset.status}</StatusBadge><Button variant="secondary" onClick={() => { const next = window.prompt("Set asset status", selectedAsset.status); if (next && ["Operational", "Under maintenance", "Down", "Retired"].includes(next)) { updateData((p) => ({ ...p, assets: p.assets.map((a) => a.id === selectedAsset.id ? { ...a, status: next as Asset["status"] } : a) })); setSelectedAsset({ ...selectedAsset, status: next as Asset["status"] }); } }}>Update status</Button></div> :
        assetTab === "History" ? <Timeline items={data.workOrders.filter((order) => order.asset === selectedAsset.name).map((order) => ({ title: order.title, date: order.dueDate, detail: `${order.id} · ${order.status}` }))} /> :
        assetTab === "Documents" ? <EmptyState title="No documents attached" detail="Equipment manuals and service records can be kept with this asset." /> :
        <div className="detail-list">{data.parts.slice(0, 3).map((part) => <div key={part.id}><span>{part.name}</span><b>{part.stock} in stock</b></div>)}</div>}
      </div>}
    </Dialog>
    <Dialog open={resetOpen} onClose={() => setResetOpen(false)} title="Reset demo data">
      <p className="dialog-copy">This replaces all local demo changes with the original EquipExpert sample data. This cannot be undone.</p>
      <div className="dialog-actions"><Button variant="secondary" onClick={() => setResetOpen(false)}>Cancel</Button><Button variant="danger" onClick={() => { updateData(() => demoRepository.reset()); setResetOpen(false); toast.success("Demo data restored."); }}>Reset data</Button></div>
    </Dialog>
    <Toaster position="bottom-right" richColors closeButton />
  </div>;
}

function WorkspaceNav({ active, role, modules: allowedModules, onNavigate, onSignOut, mobile, setMobile }: { active: ModuleName; role: Role; modules: typeof modules; onNavigate: (module: ModuleName) => void; onSignOut: () => void; mobile: boolean; setMobile: (value: boolean) => void }) {
  const content = <><div className="sidebar-brand"><span className="brand-symbol"><IconBuildingFactory2 size={21} /></span><span className="sidebar-brand-copy"><b>{brand.name}</b><small>{brand.tagline}</small></span><IconButton label="Close menu" className="mobile-close" onClick={() => setMobile(false)}><IconX size={19} /></IconButton></div>
    <div className="workspace-badge"><span className="workspace-badge-mark">NP</span><span className="workspace-badge-label"><b>North Plant</b><small>Operations workspace</small></span><IconChevronDown className="sidebar-chevron" size={15} /></div>
    <nav className="side-nav" aria-label="Workspace modules">{["Overview", "Manage", "Insights", "Admin"].map((group) => {
      const groupItems = allowedModules.filter((item) => item.group === group);
      if (!groupItems.length) return null;
      return <div className="nav-group" key={group}><span className="nav-group-label">{group}</span>{groupItems.map(({ name, slug, icon: Icon }) => <button key={slug} className={active === name ? "nav-link nav-active" : "nav-link"} aria-current={active === name ? "page" : undefined} onClick={() => onNavigate(name)} title={name}><Icon size={19} stroke={1.8} /><span className="nav-copy">{name}</span>{name === "Alerts" && <span className="nav-count">3</span>}</button>)}</div>;
    })}</nav>
    <div className="sidebar-bottom"><div className="sidebar-help"><span className="help-icon"><IconTool size={17} /></span><span className="sidebar-brand-copy"><b>Need a hand?</b><small>Visit the help center</small></span><IconArrowUpRight size={15} /></div><button onClick={onSignOut} className="sidebar-account"><span className="avatar">AM</span><span className="sidebar-brand-copy"><b>{role}</b><small>Demo workspace</small></span><IconChevronDown size={15} /></button></div></>;
  return <><aside className="sidebar frosted"><div className="sidebar-content">{content}</div></aside><Drawer open={mobile} onClose={() => setMobile(false)}><div className="mobile-sidebar">{content}</div></Drawer></>;
}

function TopBar({ title, query, setQuery, session, count, onAlerts, onSignOut, onMobile }: { title: string; query: string; setQuery: (value: string) => void; session: Session; count: number; onAlerts: () => void; onSignOut: () => void; onMobile: () => void }) {
  const setTheme = (value: string) => {
    document.documentElement.dataset.themeChoice = value;
    document.documentElement.dataset.theme = value === "dark" || (value === "system" && matchMedia("(prefers-color-scheme: dark)").matches) ? "dark" : "light";
    try { localStorage.setItem("equipexpert-theme", value); } catch { toast.error("Could not save the theme preference."); }
  };
  const cycleTheme = () => {
    const current = document.documentElement.dataset.themeChoice || "system";
    setTheme(current === "light" ? "dark" : current === "dark" ? "system" : "light");
    toast.success("Appearance preference updated.");
  };
  return <header className="topbar frosted"><div className="topbar-left"><IconButton label="Open navigation" className="mobile-menu" onClick={onMobile}><IconMenu2 size={21} /></IconButton><div className="topbar-title">{title}</div><div className="topbar-search"><IconSearch size={17} /><input aria-label={t("action.search")} placeholder="Search assets, work orders…" value={query} onChange={(e) => setQuery(e.target.value)} /><kbd>⌘ K</kbd></div></div><div className="topbar-right"><span className="demo-pill"><i />{t("app.demo")}</span><IconButton label="Change appearance" onClick={cycleTheme}><ThemeGlyph /></IconButton><IconButton label={`${count} unread notifications`} onClick={onAlerts} className="notification-button"><IconBell size={19} />{count > 0 && <span className="notification-dot">{count}</span>}</IconButton><Menu label={<span className="user-trigger"><span className="avatar avatar-small">{session.name.split(" ").map((x) => x[0]).join("")}</span><span className="user-trigger-copy"><b>{session.name}</b><small>{session.role}</small></span><IconChevronDown size={15} /></span>} items={[{ label: "Appearance: light / dark / system", onClick: cycleTheme }, { label: "Settings", onClick: () => window.location.assign("/workspace/settings") }, { label: t("action.signOut"), onClick: onSignOut }]} /></div></header>;
}
function ThemeGlyph() {
  const theme = typeof document === "undefined" ? "light" : document.documentElement.dataset.theme;
  return theme === "dark" ? <IconMoon size={18} /> : theme === "light" ? <IconSun size={18} /> : <IconDeviceDesktop size={18} />;
}

function Dashboard({ data, go }: { data: DemoData; go: (module: ModuleName) => void }) {
  const today = currentDate();
  const open = data.workOrders.filter((item) => item.status !== "Completed");
  const overdue = data.workOrders.filter((item) => item.status !== "Completed" && item.dueDate < today);
  const down = data.assets.filter((item) => item.status === "Down");
  const pmDue = data.workOrders.filter((item) => item.type === "Preventive" && item.dueDate <= today);
  const compliant = pmDue.filter((item) => item.status === "Completed" && (item.completedDate || item.dueDate) <= item.dueDate).length;
  const compliance = pmDue.length ? Math.round(compliant / pmDue.length * 100) : 100;
  const statusCounts = orderStatuses.map((status) => data.workOrders.filter((item) => item.status === status).length);
  const stats = [
    { title: t("dashboard.openOrders"), value: open.length, change: "3 need attention", icon: IconClipboardCheck, tone: "orange" },
    { title: t("dashboard.overdue"), value: overdue.length, change: "Requires follow-up", icon: IconAlertTriangle, tone: "red" },
    { title: t("dashboard.assetsDown"), value: down.length, change: "Unplanned downtime", icon: IconGauge, tone: "purple" },
    { title: t("dashboard.pmCompliance"), value: `${compliance}%`, change: "This month", icon: IconCalendarEvent, tone: "teal" },
  ];
  const upcoming = [...data.schedules].sort((a, b) => a.nextDate.localeCompare(b.nextDate)).slice(0, 3);
  const mttrHours = data.workOrders.filter((item) => item.type === "Corrective" && item.status === "Completed").reduce((sum, item) => sum + item.actualHours, 0) / Math.max(1, data.workOrders.filter((item) => item.type === "Corrective" && item.status === "Completed").length);
  return <div className="dashboard-grid">
    <div className="dashboard-welcome"><div><span className="greeting-eyebrow"><span className="greeting-dot" /> LIVE OPERATIONS SNAPSHOT</span><h2>{t("dashboard.welcome")}</h2><p>{t("dashboard.subtitle")}</p></div><div className="welcome-right"><span className="date-chip">{new Intl.DateTimeFormat("en", { weekday: "long", month: "short", day: "numeric" }).format(new Date())}</span><span className="welcome-shift"><IconActivity size={15} /> Day shift in progress</span></div></div>
    {stats.map(({ title, value, change, icon: Icon, tone }) => <Card key={title} className={`kpi-card kpi-${tone}`}><div className="kpi-top"><span>{title}</span><span className="kpi-icon"><Icon size={18} /></span></div><strong>{value}</strong><small>{change}</small></Card>)}
    <Card className="chart-card status-chart-card"><div className="card-heading"><div><h3>{t("dashboard.status")}</h3><p>Current workload distribution</p></div><button className="text-link" onClick={() => go("Work Orders")}>{t("action.viewAll")} <IconArrowUpRight size={15} /></button></div><div className="status-chart-layout"><StatusChart values={statusCounts} /><div className="status-legend">{orderStatuses.map((status, i) => <div key={status}><i className={`legend-dot legend-${i}`} /><span>{statusLabel(status)}</span><b>{statusCounts[i]}</b></div>)}</div></div></Card>
    <Card className="chart-card trend-card"><div className="card-heading"><div><h3>{t("dashboard.downtime")}</h3><p>Hours lost · last 7 days</p></div><Badge tone="blue">This week</Badge></div><div className="trend-chart"><Charts /></div><div className="chart-summary"><span>Average downtime</span><b>1.2 hrs / day</b></div></Card>
    <Card className="list-card upcoming-card"><div className="card-heading"><div><h3>{t("dashboard.upcoming")}</h3><p>Scheduled preventive work</p></div><button className="text-link" onClick={() => go("Preventive Maintenance")}>{t("action.viewAll")} <IconArrowUpRight size={15} /></button></div><div className="upcoming-list">{upcoming.map((schedule) => <div className="upcoming-row" key={schedule.id}><span className="calendar-mini"><small>{new Date(`${schedule.nextDate}T00:00:00`).toLocaleString("en", { month: "short" }).toUpperCase()}</small><b>{new Date(`${schedule.nextDate}T00:00:00`).getDate()}</b></span><div className="upcoming-copy"><b>{schedule.title}</b><small>{schedule.asset} · {schedule.frequency}</small></div><span className="due-label">{schedule.status}</span></div>)}</div></Card>
    <Card className="list-card alerts-card"><div className="card-heading"><div><h3>{t("dashboard.critical")}</h3><p>Items that need attention</p></div><button className="text-link" onClick={() => go("Alerts")}>{t("action.viewAll")} <IconArrowUpRight size={15} /></button></div><div className="alert-list">{data.alerts.filter((item) => !item.read).slice(0, 3).map((alert) => <div className="alert-row" key={alert.id}><span className={`alert-mark alert-${alert.level.toLowerCase()}`}><IconAlertTriangle size={16} /></span><div><b>{alert.title}</b><small>{alert.detail}</small></div><time>{alert.date}</time></div>)}</div></Card>
    <div className="dashboard-footnote"><span><IconActivity size={15} /> MTTR {mttrHours.toFixed(1)}h</span><span>Data updates automatically from your work orders and asset events</span><button onClick={() => go("Reports")}>Explore reports <IconArrowUpRight size={15} /></button></div>
  </div>;
}

function ModuleView({ module, data, query, setQuery, filter, setFilter, page, setPage, view, setView, updateData, openCreate, onSelectAsset, session }: {
  module: ModuleName; data: DemoData; query: string; setQuery: (value: string) => void; filter: string; setFilter: (value: string) => void; page: number; setPage: (value: number) => void; view: string; setView: (value: string) => void; updateData: (update: (previous: DemoData) => DemoData) => void; openCreate: () => void; onSelectAsset: (asset: Asset) => void; session: Session;
}) {
  const rows = useMemo(() => rowsFor(module, data, session), [module, data, session]);
  const shown = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    return rows.filter((row) => {
      const matchesSearch = !normalized || row.search.toLowerCase().includes(normalized);
      const matchesFilter = filter === "All" || row.status === filter || row.priority === filter || (filter === "Low stock" && row.status === "Low stock");
      return matchesSearch && matchesFilter;
    });
  }, [rows, query, filter]);
  const pages = Math.max(1, Math.ceil(shown.length / 7));
  const pageRows = shown.slice((page - 1) * 7, page * 7);
  const createAllowed = canAccess(session.role, module, "create");
  const filters = module === "Work Orders" ? ["All", ...orderStatuses] : module === "Assets" ? ["All", "Operational", "Under maintenance", "Down", "Retired"] : module === "Alerts" ? ["All", "Unread", "Read"] : module === "Spare Parts" ? ["All", "Low stock"] : module === "Inspections" ? ["All", "Pass", "Fail"] : ["All"];
  const csvRows = shown.map((row) => row.columns.join(","));
  const completedRepairs = data.workOrders.filter((item) => item.type === "Corrective" && item.status === "Completed");
  const mttr = completedRepairs.reduce((sum, item) => sum + item.actualHours, 0) / Math.max(1, completedRepairs.length);
  const downtimeHours = data.downtime.reduce((sum, event) => {
    const start = new Date(event.start).getTime();
    const end = event.end ? new Date(event.end).getTime() : Date.now();
    return sum + (Number.isFinite(start) && Number.isFinite(end) ? Math.max(0, end - start) / 3_600_000 : 0);
  }, 0);
  const failures = data.downtime.length;
  const operatingHours = Math.max(0, data.assets.filter((asset) => asset.status !== "Retired").length * 720 - downtimeHours);
  const mtbf = failures ? operatingHours / failures : 0;
  const metricCards = module === "Reports" ? [
    { title: "Mean time to repair", value: `${Math.round(mttr * 10) / 10} hrs`, help: "Total completed corrective repair hours ÷ repairs" },
    { title: "Mean time between failures", value: `${Math.round(mtbf)} hrs`, help: "Operating hours ÷ recorded downtime events" },
    { title: "PM compliance", value: `${Math.round(data.workOrders.filter((x) => x.type === "Preventive" && x.status === "Completed").length / Math.max(1, data.workOrders.filter((x) => x.type === "Preventive").length) * 100)}%`, help: "Preventive orders completed on time" },
  ] : module === "Downtime" ? [
    { title: "Events this month", value: String(data.downtime.length), help: "Logged across all assets" },
    { title: "Open events", value: String(data.downtime.filter((x) => !x.end).length), help: "Assets currently impacted" },
    { title: "Mean time to repair", value: `${Math.max(1, Math.round(data.workOrders.filter((x) => x.status === "Completed").reduce((s, x) => s + x.actualHours, 0) / Math.max(1, data.workOrders.filter((x) => x.status === "Completed").length) * 10) / 10)} hrs`, help: "Average repair duration" },
  ] : null;
  const changeStatus = (id: string, next: string) => {
    const current = data.workOrders.find((item) => item.id === id);
    if (!current) return;
    let actualHours = current.actualHours;
    if (next === "Completed") {
      const entered = window.prompt("Enter actual repair hours", String(current.actualHours || current.estimatedHours));
      if (entered === null) return;
      actualHours = Number(entered);
      if (!Number.isFinite(actualHours) || actualHours < 0) { toast.error("Actual hours must be a valid non-negative number."); return; }
    }
    updateData((p) => ({ ...p, workOrders: p.workOrders.map((w) => w.id === id ? { ...w, status: next as WorkStatus, actualHours, completedDate: next === "Completed" ? currentDate() : undefined } : w) }));
  };
  const toggleAlert = (id: string) => updateData((p) => ({ ...p, alerts: p.alerts.map((a) => a.id === id ? { ...a, read: !a.read } : a) }));
  const adjustStock = (id: string, amount: number) => updateData((p) => ({ ...p, parts: p.parts.map((x) => x.id === id ? { ...x, stock: Math.max(0, x.stock + amount) } : x) }));
  const finishDowntime = (id: string) => updateData((p) => ({ ...p, downtime: p.downtime.map((x) => x.id === id ? { ...x, end: new Date().toISOString().slice(0, 16) } : x) }));
  const removeUser = (id: string) => {
    const user = data.users.find((item) => item.id === id);
    if (user?.role === "Admin" && data.users.filter((item) => item.role === "Admin").length <= 1) { toast.error("The last Admin cannot be removed."); return; }
    if (window.confirm("Remove this demo user?")) updateData((p) => ({ ...p, users: p.users.filter((item) => item.id !== id) }));
  };
  const markAll = () => updateData((p) => ({ ...p, alerts: p.alerts.map((item) => ({ ...item, read: true })) }));
  return <div className="module-stack">
    {metricCards && <div className="report-metrics">{metricCards.map((item) => <Card key={item.title}><span>{item.title}</span><b>{item.value}</b><small>{item.help}</small></Card>)}</div>}
    {module === "Inspections" && <Card className="inspection-banner"><span className="inspection-icon"><IconClipboardCheck size={20} /></span><div><b>Run an equipment checklist</b><small>Record a pass or fail result. Failed checks automatically create corrective work.</small></div><Button onClick={openCreate}><IconPlus size={16} /> Start inspection</Button></Card>}
    {module === "Preventive Maintenance" && <Card className="pm-summary"><div><IconCalendarEvent size={20} /><span><b>{data.schedules.length} active schedules</b><small>Calendar- and usage-based maintenance plans</small></span></div><div className="pm-next"><b>{data.schedules.filter((s) => s.nextDate <= currentDate()).length}</b><small>Due now</small></div><Button variant="secondary" onClick={() => { const current = data.schedules[0]; if (!current) { toast.error("Create a schedule before generating work."); return; } const order: WorkOrder = { id: `WO-${String(Date.now()).slice(-5)}`, title: current.title, asset: current.asset, type: "Preventive", priority: "Medium", status: "Open", assignee: "Unassigned", dueDate: current.nextDate, estimatedHours: 1, actualHours: 0, partsUsed: [], comments: [] }; updateData((p) => ({ ...p, workOrders: [order, ...p.workOrders] })); toast.success("Preventive work order generated."); }}>Generate work order</Button></Card>}
    <Card className="module-card"><div className="module-toolbar"><div className="module-search"><IconSearch size={16} /><Input aria-label={`Search ${module}`} placeholder={`Search ${module.toLowerCase()}…`} value={query} onChange={(e) => { setQuery(e.target.value); setPage(1); }} /></div><div className="toolbar-controls"><div className="filter-select"><IconFilter size={16} /><Select aria-label="Filter items" value={filter} onChange={(e) => { setFilter(e.target.value); setPage(1); }}>{filters.map((item) => <option key={item}>{item}</option>)}</Select></div>{module === "Alerts" && <Button variant="secondary" onClick={markAll}><IconCheck size={16} /> Mark all read</Button>}{module === "Inspections" && <Button variant="secondary" onClick={() => { const fail = window.confirm("Record a failed checklist item? Choose OK to record fail, or Cancel to record pass."); if (fail) { updateData((p) => ({ ...p, workOrders: [{ id: `WO-${String(Date.now()).slice(-5)}`, title: "Corrective action: safety inspection", asset: p.assets[0]?.name || "Equipment", type: "Corrective", priority: "High", status: "Open", assignee: session.name, dueDate: currentDate(), estimatedHours: 1, actualHours: 0, partsUsed: [], comments: ["Failed item needs review"] }, ...p.workOrders] })); toast.success("Corrective work order created from failed inspection."); } else toast.success("Inspection passed and recorded."); }}><IconClipboardCheck size={16} /> Run checklist</Button>}</div></div>
      {view === "Kanban" && module === "Work Orders" ? <div className="kanban-board">{orderStatuses.map((status) => <section className="kanban-column" key={status}><div className="kanban-heading"><span>{statusLabel(status)}</span><Badge>{data.workOrders.filter((w) => w.status === status).length}</Badge></div>{data.workOrders.filter((w) => w.status === status).map((order) => <article className="kanban-card surface" key={order.id}><div><span className="muted">{order.id}</span><PriorityBadge>{order.priority}</PriorityBadge></div><b>{order.title}</b><small>{order.asset}</small><div className="kanban-footer"><span>{order.assignee}</span><select aria-label={`Status for ${order.id}`} value={order.status} onChange={(e) => changeStatus(order.id, e.target.value)}>{orderStatuses.map((s) => <option key={s}>{s}</option>)}</select></div></article>)}</section>)}</div> :
      shown.length === 0 ? <EmptyState title={t("common.noResults")} detail={query ? "Try another search or adjust the filter." : "New records will appear here once added."} /> :
      <Table><thead><tr>{columnHeads(module).map((head) => <th key={head}>{head}</th>)}<th className="actions-head">Actions</th></tr></thead><tbody>{pageRows.map((row) => <tr key={row.id} onClick={() => { const asset = data.assets.find((item) => item.id === row.id); if (asset) onSelectAsset(asset); }} className={module === "Assets" ? "clickable-row" : ""}>
        {row.cells.map((cell, index) => <td key={`${row.id}-${index}`}>{cell}</td>)}
        <td className="row-actions">{module === "Work Orders" && <select aria-label={`Change status for ${row.id}`} value={data.workOrders.find((w) => w.id === row.id)?.status} onClick={(e) => e.stopPropagation()} onChange={(e) => changeStatus(row.id, e.target.value)}>{orderStatuses.map((s) => <option key={s}>{s}</option>)}</select>}
          {module === "Spare Parts" && <div className="stock-actions"><button aria-label="Use one part" onClick={() => adjustStock(row.id, -1)}>−</button><button aria-label="Add one part" onClick={() => adjustStock(row.id, 1)}>+</button></div>}
          {module === "Alerts" && <Button variant="ghost" onClick={() => toggleAlert(row.id)}>{data.alerts.find((a) => a.id === row.id)?.read ? "Mark unread" : "Mark read"}</Button>}
          {module === "Downtime" && data.downtime.find((x) => x.id === row.id)?.end === "" && <Button variant="secondary" onClick={() => finishDowntime(row.id)}>Resolve</Button>}
          {module === "Users & Roles" && canAccess(session.role, module, "delete") && <Button variant="ghost" onClick={() => removeUser(row.id)}>Remove</Button>}
          {module === "Assets" && <IconArrowUpRight className="row-arrow" size={17} />}
        </td>
      </tr>)}</tbody></Table>}
      {shown.length > 0 && <Pagination page={page} pages={pages} onChange={setPage} />}
    </Card>
    {module === "Inspections" && <Card className="inspection-history"><div className="card-heading"><div><h3>Recent inspection activity</h3><p>Work orders recorded from checklist runs</p></div></div><Timeline items={data.workOrders.filter((x) => x.type === "Inspection" || x.title.startsWith("Corrective action")).slice(0, 5).map((x) => ({ title: x.title, date: x.dueDate, detail: `${x.asset} · ${x.status}` }))} /></Card>}
  </div>;
}

type Row = { id: string; search: string; status?: string; priority?: string; columns: string[]; cells: ReactNode[] };
function rowsFor(module: ModuleName, data: DemoData, session: Session): Row[] {
  if (module === "Assets") return data.assets.map((a) => ({ id: a.id, search: `${a.name} ${a.tag} ${a.category} ${a.plant} ${a.area} ${a.manufacturer}`, status: a.status, columns: [a.id, a.name, a.tag, a.category, a.plant, a.status, a.criticality], cells: [<span className="mono" key="id">{a.id}</span>, <span className="asset-name-cell" key="name"><b>{a.name}</b><small>{a.manufacturer} · {a.model}</small></span>, <span className="mono" key="tag">{a.tag}</span>, a.category, a.plant, <StatusBadge key="status">{a.status}</StatusBadge>, <Badge key="crit" tone={a.criticality === "A" ? "red" : a.criticality === "B" ? "amber" : "grey"}>Class {a.criticality}</Badge>] }));
  if (module === "Work Orders") return data.workOrders.filter((w) => session.role === "Technician" ? w.assignee === session.name || w.createdBy === session.name : session.role === "Operator" ? w.createdBy === session.name : true).map((w) => ({ id: w.id, search: `${w.id} ${w.title} ${w.asset} ${w.assignee}`, status: w.status, priority: w.priority, columns: [w.id, w.title, w.asset, w.priority, w.status, w.assignee, w.dueDate], cells: [<span className="mono" key="id">{w.id}</span>, <span className="order-name-cell" key="title"><b>{w.title}</b><small>{w.type} · {w.estimatedHours}h est.</small></span>, w.asset, <PriorityBadge key="priority">{w.priority}</PriorityBadge>, <StatusBadge key="status">{statusLabel(w.status)}</StatusBadge>, w.assignee, <span className={w.dueDate < currentDate() && w.status !== "Completed" ? "overdue-date" : ""} key="due">{w.dueDate}</span>] }));
  if (module === "Preventive Maintenance") return data.schedules.map((s) => ({ id: s.id, search: `${s.id} ${s.title} ${s.asset} ${s.frequency}`, status: s.status, columns: [s.id, s.title, s.asset, s.type, s.frequency, s.nextDate, s.status], cells: [<span className="mono" key="id">{s.id}</span>, <b key="title">{s.title}</b>, s.asset, <Badge key="type" tone={s.type === "Calendar" ? "blue" : "neutral"}>{s.type}</Badge>, s.frequency, s.nextDate, <StatusBadge key="status">{s.status}</StatusBadge>] }));
  if (module === "Spare Parts") return data.parts.map((p) => ({ id: p.id, search: `${p.name} ${p.sku} ${p.location}`, status: p.stock <= p.minimum ? "Low stock" : "In stock", columns: [p.id, p.name, p.sku, String(p.stock), String(p.minimum), p.unitCost.toFixed(2), p.location], cells: [<span className="mono" key="id">{p.id}</span>, <b key="name">{p.name}</b>, <span className="mono" key="sku">{p.sku}</span>, <span className={p.stock <= p.minimum ? "stock-low" : ""} key="stock">{p.stock} units</span>, `${p.minimum} units`, `$${p.unitCost.toFixed(2)}`, p.location] }));
  if (module === "Downtime") return data.downtime.map((d) => ({ id: d.id, search: `${d.id} ${d.asset} ${d.cause}`, status: d.end ? "Resolved" : "Open", columns: [d.id, d.asset, d.cause, d.start.replace("T", " "), d.end ? d.end.replace("T", " ") : "Ongoing"], cells: [<span className="mono" key="id">{d.id}</span>, <b key="asset">{d.asset}</b>, d.cause, d.start.replace("T", " "), d.end ? d.end.replace("T", " ") : <StatusBadge key="ongoing">Down</StatusBadge>] }));
  if (module === "Alerts") return data.alerts.map((a) => ({ id: a.id, search: `${a.title} ${a.detail} ${a.level}`, status: a.read ? "Read" : "Unread", columns: [a.id, a.title, a.detail, a.level, a.date, a.read ? "Read" : "Unread"], cells: [<span className="mono" key="id">{a.id}</span>, <b key="title">{a.title}</b>, a.detail, <StatusBadge key="level">{a.level}</StatusBadge>, a.date, <Badge key="read" tone={a.read ? "grey" : "blue"}>{a.read ? "Read" : "Unread"}</Badge>] }));
  if (module === "Users & Roles") return data.users.map((u) => ({ id: u.id, search: `${u.name} ${u.username} ${u.role}`, status: u.role, columns: [u.id, u.name, u.username, u.role], cells: [<span className="mono" key="id">{u.id}</span>, <b key="name">{u.name}</b>, u.username, <Badge key="role" tone={u.role === "Admin" ? "purple" : u.role === "Manager" ? "blue" : "neutral"}>{u.role}</Badge>] }));
  if (module === "Inspections") return data.workOrders.filter((w) => w.type === "Inspection").map((w) => ({ id: w.id, search: `${w.id} ${w.title} ${w.asset} ${w.assignee}`, status: w.status, columns: [w.id, w.title, w.asset, w.assignee, w.dueDate, w.status], cells: [<span className="mono" key="id">{w.id}</span>, <b key="title">{w.title}</b>, w.asset, w.assignee, w.dueDate, <StatusBadge key="status">{statusLabel(w.status)}</StatusBadge>] }));
  if (module === "Reports") return data.assets.map((asset) => ({ id: asset.id, search: `${asset.id} ${asset.name} ${asset.plant}`, status: asset.status, columns: [asset.id, asset.name, asset.plant, String(data.workOrders.filter((w) => w.asset === asset.name).length), data.downtime.filter((d) => d.asset === asset.name).length.toString(), asset.status], cells: [<span className="mono" key="id">{asset.id}</span>, <b key="name">{asset.name}</b>, asset.plant, String(data.workOrders.filter((w) => w.asset === asset.name).length), String(data.downtime.filter((d) => d.asset === asset.name).length), <StatusBadge key="status">{asset.status}</StatusBadge>] }));
  return [];
}
function columnHeads(module: ModuleName) {
  const heads: Partial<Record<ModuleName, string[]>> = {
    Assets: ["Asset ID", "Asset", "Tag", "Category", "Plant", "Status", "Criticality"],
    "Work Orders": ["Order", "Work description", "Asset", "Priority", "Status", "Assignee", "Due date"],
    "Preventive Maintenance": ["Schedule", "Plan", "Asset", "Type", "Frequency", "Next due", "Status"],
    "Spare Parts": ["Part ID", "Part", "SKU", "In stock", "Minimum", "Unit cost", "Location"],
    Downtime: ["Event", "Asset", "Cause", "Started", "Ended"],
    Alerts: ["Alert", "Title", "Details", "Level", "Received", "State"],
    "Users & Roles": ["User ID", "Name", "Username", "Role"],
    Inspections: ["Run", "Checklist", "Asset", "Assigned to", "Date", "Status"],
    Reports: ["Asset", "Name", "Plant", "Work orders", "Events", "Status"],
  };
  return heads[module] || [];
}

function CreateForm({ module, data, onSubmit, onCancel }: { module: ModuleName; data: DemoData; onSubmit: (event: FormEvent<HTMLFormElement>) => void; onCancel: () => void }) {
  const assetOptions = data.assets.filter((a) => a.status !== "Retired").map((a) => a.name);
  const fields: FieldDef[] = module === "Assets" ? [
    { key: "name", label: "Asset name", required: true }, { key: "tag", label: "Asset tag", required: true }, { key: "category", label: "Category", required: true }, { key: "plant", label: "Plant", options: data.plants }, { key: "area", label: "Area", options: data.areas }, { key: "manufacturer", label: "Manufacturer" }, { key: "model", label: "Model" }, { key: "serial", label: "Serial number" }, { key: "installDate", label: "Install date", type: "date" }, { key: "criticality", label: "Criticality", options: ["A", "B", "C"] }, { key: "meter", label: "Meter reading", type: "number" },
  ] : module === "Work Orders" ? [
    { key: "title", label: "Work order title", required: true }, { key: "asset", label: "Asset", required: true, options: assetOptions }, { key: "type", label: "Work type", options: ["Corrective", "Preventive", "Inspection"] }, { key: "priority", label: "Priority", options: ["Low", "Medium", "High", "Critical"] }, { key: "assignee", label: "Assignee", options: data.users.filter((u) => u.role === "Technician" || u.role === "Manager").map((u) => u.name) }, { key: "dueDate", label: "Due date", type: "date" }, { key: "estimatedHours", label: "Estimated hours", type: "number" },
  ] : module === "Preventive Maintenance" ? [
    { key: "title", label: "Schedule name", required: true }, { key: "asset", label: "Asset", options: assetOptions }, { key: "scheduleType", label: "Schedule type", options: ["Calendar", "Usage"] }, { key: "frequency", label: "Frequency", required: true }, { key: "nextDate", label: "Next due", type: "date" },
  ] : module === "Spare Parts" ? [
    { key: "name", label: "Part name", required: true }, { key: "sku", label: "SKU", required: true }, { key: "stock", label: "Current stock", type: "number", required: true }, { key: "minimum", label: "Minimum stock level", type: "number", required: true }, { key: "unitCost", label: "Unit cost", type: "number", required: true }, { key: "location", label: "Storage location" },
  ] : module === "Downtime" ? [
    { key: "asset", label: "Asset", options: assetOptions }, { key: "cause", label: "Failure cause", required: true }, { key: "date", label: "Date", type: "date" }, { key: "time", label: "Start time", type: "time" },
  ] : module === "Users & Roles" ? [
    { key: "name", label: "Full name", required: true }, { key: "username", label: "Username", required: true }, { key: "role", label: "Role", options: ["Admin", "Manager", "Technician", "Operator"] },
  ] : module === "Inspections" ? [
    { key: "title", label: "Checklist item", required: true }, { key: "asset", label: "Asset", options: assetOptions }, { key: "result", label: "Result", options: ["Pass", "Fail"] }, { key: "notes", label: "Notes" },
  ] : [];
  return <form className="record-form" onSubmit={onSubmit}><div className="form-grid">{fields.map((field) => <label key={field.key} className={`form-label ${field.key === "notes" ? "full-field" : ""}`}>{field.label}{field.options ? <Select name={field.key} required={field.required}>{field.options.map((option) => <option key={option}>{option}</option>)}</Select> : field.key === "notes" ? <Textarea name={field.key} rows={3} /> : <Input name={field.key} type={field.type || "text"} required={field.required} min={field.type === "number" ? 0 : undefined} defaultValue={field.type === "date" ? currentDate() : undefined} />}</label>)}</div><div className="dialog-actions"><Button type="button" variant="secondary" onClick={onCancel}>{t("action.cancel")}</Button><Button type="submit"><IconCheck size={17} /> Save record</Button></div></form>;
}

function Settings({ data, updateData, theme, setTheme, resetOpen, canEdit }: { data: DemoData; updateData: (update: (previous: DemoData) => DemoData) => void; theme: string; setTheme: (value: string) => void; resetOpen: () => void; canEdit: boolean }) {
  const [plant, setPlant] = useState("");
  const [area, setArea] = useState("");
  const addPlant = (e: FormEvent) => { e.preventDefault(); if (!canEdit || !plant.trim()) return; updateData((p) => ({ ...p, plants: [...p.plants, plant.trim()] })); setPlant(""); toast.success("Plant added."); };
  const addArea = (e: FormEvent) => { e.preventDefault(); if (!canEdit || !area.trim()) return; updateData((p) => ({ ...p, areas: [...p.areas, area.trim()] })); setArea(""); toast.success("Area added."); };
  return <div className="settings-grid"><Card className="settings-card"><div className="settings-heading"><span className="settings-icon"><IconSun size={19} /></span><div><h3>Appearance</h3><p>Choose how EquipExpert looks on this device.</p></div></div><ThemeToggle theme={theme} setTheme={setTheme} /></Card>
    <Card className="settings-card"><div className="settings-heading"><span className="settings-icon"><IconBuildingFactory2 size={19} /></span><div><h3>Plants and areas</h3><p>Organize equipment by facility and location.</p></div></div><div className="settings-lists"><div><b>Plants</b>{data.plants.map((item) => <span key={item}>{item}</span>)}{canEdit && <form className="inline-add" onSubmit={addPlant}><Input aria-label="New plant name" placeholder="New plant name" value={plant} onChange={(e) => setPlant(e.target.value)} /><Button type="submit" variant="secondary" disabled={!plant.trim()}><IconPlus size={16} /> Add</Button></form>}</div><div><b>Areas</b>{data.areas.map((item) => <span key={item}>{item}</span>)}{canEdit && <form className="inline-add" onSubmit={addArea}><Input aria-label="New area name" placeholder="New area name" value={area} onChange={(e) => setArea(e.target.value)} /><Button type="submit" variant="secondary" disabled={!area.trim()}><IconPlus size={16} /> Add</Button></form>}</div></div></Card>
    <Card className="settings-card settings-profile"><div className="settings-heading"><span className="settings-icon"><IconUsers size={19} /></span><div><h3>Demo workspace</h3><p>Local-only demo data stored in this browser.</p></div></div><div className="settings-facts"><span>Assets<b>{data.assets.length}</b></span><span>Work orders<b>{data.workOrders.length}</b></span><span>Team members<b>{data.users.length}</b></span></div>{canEdit && <Button variant="danger" onClick={resetOpen}><IconRefresh size={17} /> {t("action.reset")}</Button>}</Card></div>;
}

function getDescription(module: ModuleName) {
  const descriptions: Record<ModuleName, string> = {
    Dashboard: "A clear view of your operations, maintenance and equipment health.",
    Assets: "Track equipment, condition, and service history across your plants.",
    "Work Orders": "Coordinate repairs, inspections, and planned work from one queue.",
    "Preventive Maintenance": "Keep recurring maintenance predictable and on schedule.",
    Inspections: "Run equipment checklists and capture failed items for follow-up.",
    "Spare Parts": "Monitor inventory levels and keep essential parts available.",
    Downtime: "Understand equipment interruptions and reduce lost production time.",
    Alerts: "Review asset risks, overdue work, and inventory notifications.",
    Reports: "Measure reliability, maintenance performance, and cost by asset.",
    "Users & Roles": "Manage workspace members and their access to maintenance work.",
    Settings: "Configure this demo workspace and your display preferences.",
  };
  return descriptions[module];
}
function getCreateLabel(module: ModuleName) {
  const labels: Partial<Record<ModuleName, string>> = { Assets: "Add asset", "Work Orders": t("action.newWorkOrder"), "Preventive Maintenance": "Create PM schedule", Inspections: "Run inspection", "Spare Parts": "Add part", Downtime: "Log downtime", "Users & Roles": "Add user" };
  return labels[module] || "Add record";
}
function exportCsv(data: DemoData, filter: string) {
  const rows = data.workOrders.filter((item) => filter === "All" || item.status === filter);
  const escape = (value: string) => `"${value.replaceAll('"', '""')}"`;
  const contents = [["Work order", "Title", "Asset", "Type", "Priority", "Status", "Assignee", "Due date", "Estimated hours", "Actual hours"].map(escape).join(","), ...rows.map((item) => [item.id, item.title, item.asset, item.type, item.priority, item.status, item.assignee, item.dueDate, String(item.estimatedHours), String(item.actualHours)].map(escape).join(","))].join("\r\n");
  const url = URL.createObjectURL(new Blob([contents], { type: "text/csv;charset=utf-8" }));
  const anchor = document.createElement("a");
  anchor.href = url; anchor.download = "equipexpert-work-orders.csv"; anchor.click(); URL.revokeObjectURL(url);
  toast.success("Filtered report exported.");
}
