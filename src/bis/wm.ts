import { create } from "zustand";
import { FORM_META } from "./meta";
import { can } from "./perms";
import type { PrintDoc } from "./print";
import { useBis } from "./store";
import type { FormId } from "./types";

export type Win = {
  id: string;
  type: FormId;
  title: string;
  params: Record<string, string>;
  x: number;
  y: number;
  w: number;
  h: number;
  z: number;
  minimized: boolean;
  maximized: boolean;
};

type Modal = {
  id: string;
  type: FormId;
  title: string;
  params: Record<string, string>;
  resolve: (v: string | null) => void;
};

const dirty = new Map<string, () => boolean>();

export function setDirty(id: string, fn: (() => boolean) | null) {
  if (fn) dirty.set(id, fn);
  else dirty.delete(id);
}

let seq = 1;

interface WmState {
  windows: Win[];
  modals: Modal[];
  activeId: string | null;
  zTop: number;
  deskW: number;
  deskH: number;
  status: string;
  printDoc: PrintDoc | null;
  setDesk: (w: number, h: number) => void;
  setStatus: (s: string) => void;
  setPrint: (d: PrintDoc | null) => void;
  open: (type: FormId, params?: Record<string, string>, title?: string) => void;
  openModal: (type: FormId, params?: Record<string, string>, title?: string) => Promise<string | null>;
  close: (id: string) => Promise<void>;
  closeModal: (id: string, result: string | null) => void;
  focus: (id: string) => void;
  move: (id: string, x: number, y: number) => void;
  resize: (id: string, w: number, h: number) => void;
  toggleMax: (id: string) => void;
  minimize: (id: string) => void;
  restore: (id: string) => void;
  cascade: () => void;
  tile: (mode: "h" | "v") => void;
  closeAll: () => Promise<void>;
}

function allowed(type: FormId) {
  const perm = FORM_META[type].perm;
  if (!perm) return true;
  const session = useBis.getState().session;
  if (!session) return false;
  return can(session.role, perm);
}

const ONE = new Set<FormId>([
  "frmPatientAdmission",
  "frmPatientRegistration",
  "frmPatientEdit",
  "frmReferralCreate",
  "frmLaboratoryRequestDetails",
  "frmHospitalAdmission",
  "frmPrintPreview",
  "frmDischargeSummary",
  "frmPatientDischarge",
  "frmLaboratoryProcessing",
  "frmLaboratoryResults",
  "frmAppointmentList",
]);

function sig(type: FormId, params: Record<string, string>) {
  const entries = Object.entries(params).sort(([a], [b]) => a.localeCompare(b));
  return type + ":" + JSON.stringify(entries);
}

export const useWm = create<WmState>((set, get) => ({
  windows: [],
  modals: [],
  activeId: null,
  zTop: 1,
  deskW: 1100,
  deskH: 700,
  status: "Spremno",
  printDoc: null,
  setDesk: (deskW, deskH) => set({ deskW, deskH }),
  setStatus: (status) => set({ status }),
  setPrint: (printDoc) => set({ printDoc }),

  open: (type, params = {}, title) => {
    if (!allowed(type)) {
      void get().openModal("frmError", {
        title: "Pristup odbijen",
        message: `Nemate ovlasti za otvaranje obrasca „${FORM_META[type].title}”.`,
      });
      return;
    }
    const meta = FORM_META[type];
    if (meta.modal) {
      void get().openModal(type, params, title);
      return;
    }
    const key = sig(type, params);
    const existing = get().windows.find((w) => sig(w.type, w.params) === key);
    if (existing) {
      get().focus(existing.id);
      set((s) => ({
        windows: s.windows.map((w) => (w.id === existing.id ? { ...w, minimized: false } : w)),
      }));
      return;
    }
    const narrow = typeof window !== "undefined" && window.innerWidth < 860;
    const s = get();
    let windows = s.windows;
    if (ONE.has(type)) {
      windows = windows.filter((w) => {
        if (w.type !== type) return true;
        if (dirty.get(w.id)?.()) return true;
        dirty.delete(w.id);
        return false;
      });
    }
    const z = s.zTop + 1;
    const n = windows.length;
    const w = Math.min(meta.w, Math.max(300, s.deskW - 16));
    const h = Math.min(meta.h, Math.max(200, s.deskH - 16));
    const win: Win = {
      id: "w" + seq++,
      type,
      title: title || meta.title,
      params,
      x: narrow ? 0 : 8 + (n % 7) * 24,
      y: narrow ? 0 : 8 + (n % 7) * 24,
      w,
      h,
      z,
      minimized: false,
      maximized: narrow || w < meta.w - 40,
    };
    set({ windows: [...windows, win], activeId: win.id, zTop: z, status: meta.module });
  },

  openModal: (type, params = {}, title) => {
    if (!allowed(type) && type !== "frmError") {
      return get().openModal("frmError", {
        title: "Pristup odbijen",
        message: `Nemate ovlasti za otvaranje obrasca „${FORM_META[type].title}”.`,
      });
    }
    return new Promise((resolve) => {
      const id = "m" + seq++;
      const modal: Modal = {
        id,
        type,
        title: title || params.title || FORM_META[type].title,
        params,
        resolve,
      };
      set((s) => ({ modals: [...s.modals, modal] }));
    });
  },

  closeModal: (id, result) => {
    const m = get().modals.find((x) => x.id === id);
    if (!m) return;
    m.resolve(result);
    set((s) => ({ modals: s.modals.filter((x) => x.id !== id) }));
  },

  close: async (id) => {
    const fn = dirty.get(id);
    if (fn?.()) {
      const r = await get().openModal("frmConfirmation", {
        title: "Nespremljene promjene",
        message: "Postoje nespremljene promjene. Zatvoriti obrazac bez spremanja?",
        mode: "yesno",
      });
      if (r !== "yes") return;
    }
    dirty.delete(id);
    set((s) => {
      const windows = s.windows.filter((w) => w.id !== id);
      const top = [...windows].sort((a, b) => b.z - a.z)[0];
      return { windows, activeId: s.activeId === id ? (top?.id ?? null) : s.activeId };
    });
  },

  focus: (id) => {
    set((s) => {
      const z = s.zTop + 1;
      return {
        zTop: z,
        activeId: id,
        windows: s.windows.map((w) => (w.id === id ? { ...w, z, minimized: false } : w)),
      };
    });
  },

  move: (id, x, y) => {
    const { deskW, deskH } = get();
    set((s) => ({
      windows: s.windows.map((w) => {
        if (w.id !== id || w.maximized) return w;
        const nx = Math.min(Math.max(-20, x), Math.max(0, deskW - 80));
        const ny = Math.min(Math.max(0, y), Math.max(0, deskH - 32));
        return { ...w, x: nx, y: ny };
      }),
    }));
  },

  resize: (id, w, h) => {
    set((s) => ({
      windows: s.windows.map((win) =>
        win.id === id && !win.maximized ? { ...win, w: Math.max(280, w), h: Math.max(180, h) } : win,
      ),
    }));
  },

  toggleMax: (id) => {
    set((s) => ({
      windows: s.windows.map((w) => (w.id === id ? { ...w, maximized: !w.maximized, minimized: false } : w)),
      activeId: id,
    }));
  },

  minimize: (id) => {
    set((s) => {
      const windows = s.windows.map((w) => (w.id === id ? { ...w, minimized: true } : w));
      const top = [...windows].filter((w) => !w.minimized).sort((a, b) => b.z - a.z)[0];
      return { windows, activeId: top?.id ?? null };
    });
  },

  restore: (id) => get().focus(id),

  cascade: () => {
    set((s) => {
      let z = s.zTop;
      const windows = s.windows.map((w, i) => {
        z += 1;
        return { ...w, minimized: false, maximized: false, x: 12 + (i % 8) * 26, y: 12 + (i % 8) * 26, z };
      });
      return { windows, zTop: z, activeId: windows.at(-1)?.id ?? null };
    });
  },

  tile: (mode) => {
    set((s) => {
      const open = s.windows.filter((w) => !w.minimized);
      if (!open.length) return s;
      const n = open.length;
      let z = s.zTop;
      const windows = s.windows.map((w) => {
        const i = open.findIndex((o) => o.id === w.id);
        if (i < 0) return w;
        z += 1;
        if (mode === "v") {
          const colW = Math.floor(s.deskW / n);
          return { ...w, maximized: false, x: i * colW, y: 0, w: colW - 2, h: s.deskH - 2, z };
        }
        const rowH = Math.floor(s.deskH / n);
        return { ...w, maximized: false, x: 0, y: i * rowH, w: s.deskW - 2, h: rowH - 2, z };
      });
      return { windows, zTop: z };
    });
  },

  closeAll: async () => {
    const ids = get().windows.map((w) => w.id);
    for (const id of ids) {
      if (get().windows.some((w) => w.id === id)) await get().close(id);
    }
  },
}));

export function dismiss(id: string, result: string | null = null) {
  const s = useWm.getState();
  if (s.modals.some((m) => m.id === id)) s.closeModal(id, result);
  else void s.close(id);
}
