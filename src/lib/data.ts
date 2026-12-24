export type Role = "Admin" | "Manager" | "Technician" | "Operator";
export type AssetStatus = "Operational" | "Under maintenance" | "Down" | "Retired";
export type WorkStatus = "Open" | "In progress" | "On hold" | "Completed";
export type Priority = "Low" | "Medium" | "High" | "Critical";
export type Asset = { id: string; name: string; tag: string; category: string; plant: string; area: string; manufacturer: string; model: string; serial: string; installDate: string; status: AssetStatus; criticality: "A" | "B" | "C"; meter: number };
export type WorkOrder = { id: string; title: string; asset: string; type: "Corrective" | "Preventive" | "Inspection"; priority: Priority; status: WorkStatus; assignee: string; dueDate: string; estimatedHours: number; actualHours: number; partsUsed: string[]; comments: string[]; createdBy?: string; completedDate?: string };
export type Part = { id: string; name: string; sku: string; stock: number; minimum: number; unitCost: number; location: string };
export type Schedule = { id: string; title: string; asset: string; frequency: string; nextDate: string; type: "Calendar" | "Usage"; status: string };
export type Alert = { id: string; title: string; detail: string; level: "Critical" | "Warning" | "Info"; date: string; read: boolean };
export type DemoData = { plants: string[]; areas: string[]; assets: Asset[]; workOrders: WorkOrder[]; schedules: Schedule[]; parts: Part[]; downtime: { id: string; asset: string; cause: string; start: string; end: string }[]; alerts: Alert[]; users: { id: string; name: string; username: string; role: Role }[] };

export const seedData: DemoData = {
  plants: ["North Plant", "South Plant"],
  areas: ["Production", "Packaging", "Utilities", "Warehouse"],
  assets: [
    { id: "AST-2048", name: "Hydraulic Press 02", tag: "HP-02", category: "Press", plant: "North Plant", area: "Production", manufacturer: "Rexroth", model: "HPR-400", serial: "RX-2048-19", installDate: "2022-03-14", status: "Operational", criticality: "A", meter: 4821 },
    { id: "AST-2051", name: "Conveyor Line 4", tag: "CV-04", category: "Conveyor", plant: "North Plant", area: "Packaging", manufacturer: "Dorner", model: "2200", serial: "DN-504-22", installDate: "2021-11-08", status: "Down", criticality: "A", meter: 12103 },
    { id: "AST-3102", name: "Air Compressor A", tag: "AC-A", category: "Compressor", plant: "South Plant", area: "Utilities", manufacturer: "Atlas Copco", model: "GA30", serial: "AC-8137-A", installDate: "2023-01-27", status: "Under maintenance", criticality: "B", meter: 2090 },
    { id: "AST-1155", name: "CNC Milling Center", tag: "CNC-01", category: "CNC", plant: "North Plant", area: "Production", manufacturer: "Haas", model: "VF-2", serial: "HS-2190-01", installDate: "2020-08-02", status: "Operational", criticality: "A", meter: 9374 },
    { id: "AST-4110", name: "Cooling Tower Pump", tag: "CT-P1", category: "Pump", plant: "South Plant", area: "Utilities", manufacturer: "Grundfos", model: "NK 80", serial: "GF-6318", installDate: "2019-04-19", status: "Retired", criticality: "C", meter: 0 },
  ],
  workOrders: [
    { id: "WO-2381", title: "Replace drive belt", asset: "Conveyor Line 4", type: "Corrective", priority: "Critical", status: "In progress", assignee: "Jordan Lee", dueDate: "2026-12-23", estimatedHours: 3, actualHours: 1.5, partsUsed: ["Drive belt 4A"], comments: ["Vibration noted at startup"] },
    { id: "WO-2380", title: "Quarterly press inspection", asset: "Hydraulic Press 02", type: "Preventive", priority: "Medium", status: "Open", assignee: "Sam Rivera", dueDate: "2026-12-25", estimatedHours: 2, actualHours: 0, partsUsed: [], comments: [] },
    { id: "WO-2376", title: "Check compressor pressure", asset: "Air Compressor A", type: "Inspection", priority: "High", status: "On hold", assignee: "Jordan Lee", dueDate: "2026-12-26", estimatedHours: 1, actualHours: 0, partsUsed: [], comments: ["Awaiting gauge delivery"] },
    { id: "WO-2369", title: "Lubricate spindle", asset: "CNC Milling Center", type: "Preventive", priority: "Low", status: "Completed", assignee: "Sam Rivera", dueDate: "2026-12-20", estimatedHours: 1, actualHours: 0.8, partsUsed: ["Spindle lubricant"], comments: [], completedDate: "2026-12-20" },
    { id: "WO-2384", title: "Inspect safety interlock", asset: "Hydraulic Press 02", type: "Inspection", priority: "High", status: "Open", assignee: "Taylor Park", dueDate: "2026-12-27", estimatedHours: 1.5, actualHours: 0, partsUsed: [], comments: [] },
  ],
  schedules: [
    { id: "PM-038", title: "Press quarterly inspection", asset: "Hydraulic Press 02", frequency: "Every 90 days", nextDate: "2026-12-25", type: "Calendar", status: "Scheduled" },
    { id: "PM-041", title: "Compressor oil service", asset: "Air Compressor A", frequency: "Every 500 hours", nextDate: "2026-12-27", type: "Usage", status: "Due soon" },
    { id: "PM-019", title: "CNC spindle lubrication", asset: "CNC Milling Center", frequency: "Every 30 days", nextDate: "2026-12-30", type: "Calendar", status: "Scheduled" },
  ],
  parts: [
    { id: "PT-041", name: "Drive belt 4A", sku: "DB-4A-001", stock: 2, minimum: 4, unitCost: 28.5, location: "Bin A-04" },
    { id: "PT-122", name: "Hydraulic filter", sku: "HF-220-08", stock: 18, minimum: 6, unitCost: 42, location: "Bin B-12" },
    { id: "PT-085", name: "Spindle lubricant", sku: "SL-500", stock: 9, minimum: 3, unitCost: 16.75, location: "Bin C-02" },
    { id: "PT-201", name: "Pressure gauge 0–300", sku: "PG-300", stock: 1, minimum: 2, unitCost: 64.9, location: "Bin D-08" },
  ],
  downtime: [
    { id: "DT-511", asset: "Conveyor Line 4", cause: "Drive belt failure", start: "2026-12-23T09:20", end: "" },
    { id: "DT-508", asset: "Air Compressor A", cause: "Pressure fluctuation", start: "2026-12-21T13:05", end: "2026-12-21T15:40" },
    { id: "DT-504", asset: "Hydraulic Press 02", cause: "Seal replacement", start: "2026-12-18T08:00", end: "2026-12-18T09:30" },
  ],
  alerts: [
    { id: "AL-091", title: "Conveyor Line 4 is down", detail: "Unplanned downtime reported 2 hours ago", level: "Critical", date: "2h ago", read: false },
    { id: "AL-089", title: "Work order overdue", detail: "WO-2381 · Replace drive belt", level: "Critical", date: "1d ago", read: false },
    { id: "AL-084", title: "Parts below minimum stock", detail: "Drive belt 4A · 2 units remaining", level: "Warning", date: "2d ago", read: false },
    { id: "AL-079", title: "Preventive maintenance due soon", detail: "Hydraulic Press 02 · Due Dec 25", level: "Info", date: "3d ago", read: true },
  ],
  users: [
    { id: "USR-001", name: "Alex Morgan", username: "admin", role: "Admin" },
    { id: "USR-002", name: "Morgan Chen", username: "manager", role: "Manager" },
    { id: "USR-003", name: "Jordan Lee", username: "technician", role: "Technician" },
    { id: "USR-004", name: "Sam Rivera", username: "operator", role: "Operator" },
  ],
};

export interface DataRepository {
  load(): DemoData;
  save(data: DemoData): void;
  reset(): DemoData;
}

export const demoRepository: DataRepository = {
  load() {
    if (typeof window === "undefined") return seedData;
    try {
      const stored = window.localStorage.getItem("equipexpert-demo-data");
      return stored ? { ...seedData, ...JSON.parse(stored) as Partial<DemoData> } : seedData;
    } catch {
      return seedData;
    }
  },
  save(data) {
    if (typeof window === "undefined") return;
    try { window.localStorage.setItem("equipexpert-demo-data", JSON.stringify(data)); } catch { /* Storage may be disabled. */ }
  },
  reset() {
    if (typeof window !== "undefined") window.localStorage.removeItem("equipexpert-demo-data");
    return seedData;
  },
};

export const credentials: Record<string, { password: string; role: Role; name: string }> = {
  admin: { password: "admin123", role: "Admin", name: "Alex Morgan" },
  manager: { password: "manager123", role: "Manager", name: "Morgan Chen" },
  technician: { password: "tech123", role: "Technician", name: "Jordan Lee" },
  operator: { password: "operator123", role: "Operator", name: "Sam Rivera" },
};

export const modulePermissions = {
  Dashboard: { view: ["Admin", "Manager", "Technician", "Operator"], create: [], edit: [], delete: [], export: ["Admin", "Manager"], resolve: [] },
  Assets: { view: ["Admin", "Manager", "Technician", "Operator"], create: ["Admin", "Manager"], edit: ["Admin", "Manager"], delete: ["Admin"], export: ["Admin", "Manager"], resolve: [] },
  "Work Orders": { view: ["Admin", "Manager", "Technician", "Operator"], create: ["Admin", "Manager", "Technician", "Operator"], edit: ["Admin", "Manager", "Technician"], delete: ["Admin"], export: ["Admin", "Manager"], resolve: ["Admin", "Manager", "Technician"] },
  "Preventive Maintenance": { view: ["Admin", "Manager", "Technician"], create: ["Admin", "Manager"], edit: ["Admin", "Manager"], delete: ["Admin"], export: ["Admin", "Manager"], resolve: ["Admin", "Manager", "Technician"] },
  Inspections: { view: ["Admin", "Manager", "Technician"], create: ["Admin", "Manager", "Technician"], edit: ["Admin", "Manager", "Technician"], delete: ["Admin"], export: ["Admin", "Manager"], resolve: ["Admin", "Manager", "Technician"] },
  "Spare Parts": { view: ["Admin", "Manager", "Technician"], create: ["Admin", "Manager"], edit: ["Admin", "Manager", "Technician"], delete: ["Admin"], export: ["Admin", "Manager"], resolve: [] },
  Downtime: { view: ["Admin", "Manager", "Technician"], create: ["Admin", "Manager", "Technician"], edit: ["Admin", "Manager"], delete: ["Admin"], export: ["Admin", "Manager"], resolve: ["Admin", "Manager", "Technician"] },
  Alerts: { view: ["Admin", "Manager", "Technician", "Operator"], create: [], edit: [], delete: [], export: ["Admin", "Manager"], resolve: ["Admin", "Manager", "Technician"] },
  Reports: { view: ["Admin", "Manager"], create: [], edit: [], delete: [], export: ["Admin", "Manager"], resolve: [] },
  "Users & Roles": { view: ["Admin", "Manager"], create: ["Admin"], edit: ["Admin"], delete: ["Admin"], export: ["Admin"], resolve: [] },
  Settings: { view: ["Admin", "Manager"], create: ["Admin"], edit: ["Admin"], delete: ["Admin"], export: [], resolve: [] },
} as const;
export type ModuleName = keyof typeof modulePermissions;
export type PermissionAction = keyof typeof modulePermissions.Dashboard;

export function canAccess(role: Role, module: ModuleName, action: PermissionAction = "view"): boolean {
  return (modulePermissions[module][action] as readonly Role[]).includes(role);
}
