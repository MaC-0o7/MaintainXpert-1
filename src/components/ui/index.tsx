"use client";

import { AnimatePresence, motion } from "motion/react";
import { IconCalendar, IconChevronDown, IconChevronLeft, IconChevronRight, IconX } from "@tabler/icons-react";
import { useEffect, useRef, useState, type ButtonHTMLAttributes, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes, type TextareaHTMLAttributes } from "react";
import { createPortal } from "react-dom";
import { twMerge } from "tailwind-merge";
import { Toaster } from "sonner";

export function Button({ variant = "primary", className = "", ...props }: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: "primary" | "secondary" | "ghost" | "danger" }) {
  return <button {...props} className={twMerge(`btn btn-${variant} ${className}`)} />;
}
export function IconButton({ label, children, ...props }: ButtonHTMLAttributes<HTMLButtonElement> & { label: string }) {
  return <button {...props} aria-label={label} title={label} className={twMerge("icon-button", props.className)}>{children}</button>;
}
export function Card({ children, className = "", ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <section {...props} className={twMerge("card surface", className)}>{children}</section>;
}
export function Input(props: InputHTMLAttributes<HTMLInputElement>) { return <input {...props} className={twMerge("field", props.className)} />; }
export function Select(props: SelectHTMLAttributes<HTMLSelectElement>) { return <select {...props} className={twMerge("field", props.className)} />; }
export function Textarea(props: TextareaHTMLAttributes<HTMLTextAreaElement>) { return <textarea {...props} className={twMerge("field field-area", props.className)} />; }
export function Checkbox({ label, ...props }: InputHTMLAttributes<HTMLInputElement> & { label: string }) {
  return <label className="check-label"><input type="checkbox" {...props} /><span>{label}</span></label>;
}
export function Switch({ label, checked, onChange }: { label: string; checked: boolean; onChange: (value: boolean) => void }) {
  return <button type="button" role="switch" aria-checked={checked} aria-label={label} className={`switch ${checked ? "switch-on" : ""}`} onClick={() => onChange(!checked)}><span /></button>;
}
export function Segmented<T extends string>({ value, options, onChange }: { value: T; options: readonly T[]; onChange: (value: T) => void }) {
  return <div className="segmented" role="tablist">{options.map((option) => <button key={option} role="tab" aria-selected={value === option} className={value === option ? "selected" : ""} onClick={() => onChange(option)}>{option}</button>)}</div>;
}
export function Tabs<T extends string>({ value, options, onChange }: { value: T; options: readonly T[]; onChange: (value: T) => void }) {
  return <div className="tabs" role="tablist">{options.map((option) => <button key={option} role="tab" aria-selected={value === option} className={value === option ? "active" : ""} onClick={() => onChange(option)}>{option}</button>)}</div>;
}
export function Badge({ children, tone = "neutral" }: { children: ReactNode; tone?: "green" | "amber" | "red" | "blue" | "grey" | "neutral" | "purple" }) {
  return <span className={`badge ${tone === "neutral" ? "badge-neutral" : tone === "purple" ? "badge-purple" : `status-${tone}`}`}>{children}</span>;
}
export function StatusBadge({ children }: { children: string }) {
  const v = children.toLowerCase();
  const tone = /down|critical|overdue|fail/.test(v) ? "red" : /due|hold|warning/.test(v) ? "amber" : /progress/.test(v) ? "blue" : /retired|inactive/.test(v) ? "grey" : /operational|complete|pass/.test(v) ? "green" : "grey";
  return <Badge tone={tone}>{children}</Badge>;
}
export function PriorityBadge({ children }: { children: string }) {
  return <Badge tone={children === "Critical" || children === "High" ? "red" : children === "Medium" ? "amber" : "green"}>{children}</Badge>;
}
export function Dialog({ open, onClose, title, children }: { open: boolean; onClose: () => void; title: string; children: ReactNode }) {
  useEffect(() => { if (!open) return; const close = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); }; window.addEventListener("keydown", close); return () => window.removeEventListener("keydown", close); }, [open, onClose]);
  if (!open || typeof document === "undefined") return null;
  return createPortal(<div className="overlay" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}><motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="dialog surface" role="dialog" aria-modal="true" aria-labelledby="dialog-title"><div className="dialog-heading"><h2 id="dialog-title">{title}</h2><IconButton label="Close" onClick={onClose}><IconX size={19} /></IconButton></div>{children}</motion.div></div>, document.body);
}
export function Drawer({ open, onClose, children }: { open: boolean; onClose: () => void; children: ReactNode }) {
  if (!open || typeof document === "undefined") return null;
  return createPortal(<div className="overlay" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}><aside className="drawer surface">{children}</aside></div>, document.body);
}
export function Popover({ label, children }: { label: string; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => { const close = (e: MouseEvent) => { if (!root.current?.contains(e.target as Node)) setOpen(false); }; document.addEventListener("mousedown", close); return () => document.removeEventListener("mousedown", close); }, []);
  return <div ref={root} className="popover-root"><Button variant="secondary" onClick={() => setOpen(!open)}>{label}<IconChevronDown size={16} /></Button>{open && <div className="popover-panel surface">{children}</div>}</div>;
}
export function Menu({ label, items }: { label: ReactNode; items: { label: string; onClick: () => void }[] }) {
  const [open, setOpen] = useState(false);
  const [position, setPosition] = useState({ top: 0, right: 0 });
  const ref = useRef<HTMLButtonElement>(null);
  const toggle = () => { if (ref.current) { const box = ref.current.getBoundingClientRect(); setPosition({ top: box.bottom + 6, right: window.innerWidth - box.right }); } setOpen(!open); };
  useEffect(() => { const close = () => setOpen(false); document.addEventListener("click", close); return () => document.removeEventListener("click", close); }, []);
  return <><button ref={ref} className="menu-trigger" onClick={(e) => { e.stopPropagation(); toggle(); }}>{label}</button>{open && typeof document !== "undefined" && createPortal(<div className="menu-panel surface" style={{ top: position.top, right: position.right }} onClick={(e) => e.stopPropagation()}>{items.map((item) => <button key={item.label} onClick={() => { item.onClick(); setOpen(false); }}>{item.label}</button>)}</div>, document.body)}</>;
}
export function Tooltip({ label, children }: { label: string; children: ReactNode }) { return <span className="tooltip-root" data-tooltip={label}>{children}</span>; }
export function Toast() {
  return <Toaster position="bottom-right" richColors closeButton />;
}
export function Table({ children }: { children: ReactNode }) { return <div className="table-wrap"><table className="data-table">{children}</table></div>; }
export function Pagination({ page, pages, onChange }: { page: number; pages: number; onChange: (page: number) => void }) {
  return <div className="pagination"><span>Page {page} of {pages}</span><div><IconButton label="Previous page" disabled={page <= 1} onClick={() => onChange(Math.max(1, page - 1))}><IconChevronLeft size={17} /></IconButton><IconButton label="Next page" disabled={page >= pages} onClick={() => onChange(Math.min(pages, page + 1))}><IconChevronRight size={17} /></IconButton></div></div>;
}
export function Skeleton({ className = "" }: { className?: string }) { return <div className={`skeleton ${className}`} aria-hidden="true" />; }
export function EmptyState({ title, detail }: { title: string; detail?: string }) { return <div className="empty-state"><span className="empty-mark">0</span><h3>{title}</h3>{detail && <p>{detail}</p>}</div>; }
export function Stepper({ steps, active }: { steps: string[]; active: number }) {
  return <div className="stepper">{steps.map((step, i) => <div className={i <= active ? "step active" : "step"} key={step}><span>{i + 1}</span>{step}</div>)}</div>;
}
export function Timeline({ items }: { items: { title: string; date: string; detail?: string }[] }) {
  return <div className="timeline">{items.map((item, i) => <div className="timeline-item" key={`${item.title}-${i}`}><i /><div><b>{item.title}</b><time>{item.date}</time>{item.detail && <p>{item.detail}</p>}</div></div>)}</div>;
}
export function DatePicker({ value, onChange, label = "Choose date" }: { value: string; onChange: (value: string) => void; label?: string }) {
  const input = useRef<HTMLInputElement>(null);
  const [flip, setFlip] = useState(false);
  return <div className={`date-field ${flip ? "date-flipped" : ""}`}><IconCalendar size={17} /><input ref={input} aria-label={label} type="date" value={value} onFocus={() => { if (!input.current) return; const r = input.current.getBoundingClientRect(); setFlip(window.innerHeight - r.bottom < 300); }} onChange={(e) => onChange(e.target.value)} /></div>;
}
export function ThemeToggle({ theme, setTheme }: { theme: string; setTheme: (value: string) => void }) {
  return <div className="theme-options" aria-label="Appearance">{(["light", "dark", "system"] as const).map((mode) => <button key={mode} onClick={() => setTheme(mode)} className={theme === mode ? "selected" : ""}>{mode[0].toUpperCase() + mode.slice(1)}</button>)}</div>;
}
