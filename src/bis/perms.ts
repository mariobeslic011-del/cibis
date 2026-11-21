import type { Role } from "./types";

export type Perm =
  | "patient.read"
  | "patient.write"
  | "patient.archive"
  | "clinic.work"
  | "clinic.exam"
  | "lab.view"
  | "lab.order"
  | "lab.process"
  | "hosp.read"
  | "hosp.admit"
  | "hosp.nurse"
  | "hosp.doctor"
  | "codes.read"
  | "codes.write"
  | "admin.users"
  | "admin.org"
  | "admin.settings"
  | "admin.audit"
  | "admin.backup"
  | "reports"
  | "templates";

const GRANTS: Record<Exclude<Role, "administrator">, Perm[]> = {
  lijecnik: [
    "patient.read",
    "patient.write",
    "clinic.work",
    "clinic.exam",
    "lab.view",
    "lab.order",
    "hosp.read",
    "hosp.admit",
    "hosp.doctor",
    "codes.read",
    "reports",
    "templates",
  ],
  sestra: [
    "patient.read",
    "patient.write",
    "clinic.work",
    "clinic.exam",
    "lab.view",
    "hosp.read",
    "hosp.admit",
    "hosp.nurse",
    "codes.read",
    "reports",
  ],
  laborant: ["patient.read", "lab.view", "lab.process", "codes.read", "reports"],
  prijem: ["patient.read", "patient.write", "clinic.work", "codes.read", "reports"],
};

export function can(role: Role, perm: Perm): boolean {
  if (role === "administrator") return true;
  return GRANTS[role].includes(perm);
}

export function canAny(role: Role, perms: Perm[]): boolean {
  return perms.some((p) => can(role, p));
}

export const ROLE_LABEL: Record<Role, string> = {
  administrator: "Administrator",
  lijecnik: "Liječnik",
  sestra: "Medicinska sestra",
  laborant: "Laborant",
  prijem: "Prijemni ured",
};

export const ROLES: Role[] = ["administrator", "lijecnik", "sestra", "laborant", "prijem"];
