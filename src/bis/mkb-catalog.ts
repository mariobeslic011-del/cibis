import type { Mkb } from "./types";

type Packed = { c: string[]; r: [string, string, number][] };

let pending: Promise<Mkb[]> | null = null;

export function fetchMkbCatalog(): Promise<Mkb[]> {
  if (!pending) {
    pending = fetch("/mkb10.json")
      .then((res) => {
        if (!res.ok) throw new Error("MKB-10 šifrarnik nije učitan.");
        return res.json() as Promise<Packed>;
      })
      .then((data) =>
        data.r.map(([code, name, i]) => ({
          code,
          name,
          category: data.c[i] || "Ostalo",
        })),
      )
      .catch((err) => {
        pending = null;
        throw err;
      });
  }
  return pending;
}
