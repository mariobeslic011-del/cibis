import type { Atc } from "./types";

type Packed = { r: [string, string, string, string, string][] };

let pending: Promise<Atc[]> | null = null;

export function fetchAtcCatalog(): Promise<Atc[]> {
  if (!pending) {
    pending = fetch("/atc.json")
      .then((res) => {
        if (!res.ok) throw new Error("ATC šifrarnik nije učitan.");
        return res.json() as Promise<Packed>;
      })
      .then((data) =>
        data.r.map(([id, code, name, group, form]) => ({
          id,
          code,
          name,
          group: group || code.slice(0, 3) || "Ostalo",
          form: form || "",
        })),
      )
      .catch((err) => {
        pending = null;
        throw err;
      });
  }
  return pending;
}
