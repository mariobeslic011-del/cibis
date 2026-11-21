import { useEffect } from "react";
import { ValError } from "@/bis/helpers";
import { setDirty, useWm } from "@/bis/wm";

export function useDirtyFlag(windowId: string, dirty: boolean) {
  useEffect(() => {
    setDirty(windowId, dirty ? () => true : null);
    return () => setDirty(windowId, null);
  }, [windowId, dirty]);
}

export async function run(setErrors: (e: string[]) => void, fn: () => void | Promise<void>) {
  try {
    setErrors([]);
    await fn();
  } catch (e) {
    if (e instanceof ValError) {
      setErrors(e.messages);
      return;
    }
    const message = e instanceof Error ? e.message : "Nepoznata pogreška.";
    setErrors([message]);
    await useWm.getState().openModal("frmError", { title: "Pogreška", message });
  }
}

export async function saved(message = "Podaci su spremljeni.") {
  useWm.getState().setStatus(message);
  await useWm.getState().openModal("frmConfirmation", { title: "BIS 98", message, mode: "ok" });
}

export async function confirm(message: string, title = "Potvrda") {
  const r = await useWm.getState().openModal("frmConfirmation", { title, message, mode: "yesno" });
  return r === "yes";
}

export function openForm(type: Parameters<ReturnType<typeof useWm.getState>["open"]>[0], params?: Record<string, string>, title?: string) {
  useWm.getState().open(type, params, title);
}
