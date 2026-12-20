import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { awards } from "../../../shared/nominations.js";
type Row = {
  id: string;
  answers: Record<string, string>;
  files: string[];
  notes: string;
  review_status: string;
  submitted_at: string;
};
export function Nominations({ accessKey }: { accessKey: string }) {
  const [rows, set] = useState<Row[]>([]),
    [open, status] = useState<boolean>(),
    [query, search] = useState(""),
    [path, filter] = useState(""),
    [award, pick] = useState(""),
    [message, tell] = useState("");
  async function call(action: string, data = {}) {
    const r = await fetch("/api/ciyes-nominations", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-dashboard-key": accessKey,
      },
      body: JSON.stringify({ action, ...data }),
    });
    if (!r.ok) throw Error();
    return r.json();
  }
  async function run(work: () => Promise<void>) {
    tell("");
    try {
      await work();
    } catch {
      tell("Request failed. Check dashboard access and try again.");
    }
  }
  function load() {
    return run(async () => {
      const all: Row[] = [];
      while (true) {
        const d = await call("list", { offset: all.length });
        status(d.accepting);
        all.push(...d.rows);
        if (d.rows.length < 100) break;
      }
      set(all);
    });
  }
  useEffect(() => {
    load();
  }, [accessKey]);
  const visible = rows.filter(
    ({ id, answers: a }) =>
      (!path || path === a.path) &&
      (!award || award === a.award) &&
      [id, a.nominee, a.name, a.email, a.organisation]
        .join(" ")
        .toLowerCase()
        .includes(query.toLowerCase()),
  );
  return (
    <section className="space-y-5">
      <h2 className="font-display text-3xl">CIYES 2027 nominations</h2>
      <div className="flex gap-3 flex-wrap">
        <Button onClick={load}>Refresh nominations</Button>
        {open !== undefined && (
          <Button
            variant="outline"
            onClick={() => {
              if (
                confirm(
                  open
                    ? "Close both nomination paths?"
                    : "Reopen both nomination paths?",
                )
              )
                run(async () =>
                  status(
                    (await call("toggle", { accepting: !open })).accepting,
                  ),
                );
            }}
          >
            {open ? "Close nominations" : "Reopen nominations"}
          </Button>
        )}
      </div>
      <div className="flex flex-wrap gap-2">
        <input
          placeholder="Search names or reference"
          aria-label="Search nominations"
          className="rounded-xl p-3 border"
          onChange={(e) => search(e.target.value)}
        />
        <select aria-label="Pathway" onChange={(e) => filter(e.target.value)}>
          <option value="">Both paths</option>
          <option value="self">Self</option>
          <option value="other">Someone else</option>
        </select>
        <select
          className="max-w-full"
          aria-label="Award"
          onChange={(e) => pick(e.target.value)}
        >
          <option value="">All awards</option>
          {awards.map((x) => (
            <option key={x[0]}>{x[0]}</option>
          ))}
        </select>
      </div>
      <p role="status">{message || visible.length + " entries"}</p>
      {visible.map((r) => (
        <details className="bg-white rounded-2xl p-5 break-words" key={r.id}>
          <summary className="cursor-pointer">
            {r.answers.nominee || r.answers.name} · {r.answers.award} ·{" "}
            {r.review_status}
          </summary>
          <p className="my-3">
            {r.id} · {new Date(r.submitted_at).toLocaleString()}
          </p>
          {Object.entries(r.answers).map(([k, v]) => (
            <p key={k} className="my-2 whitespace-pre-wrap">
              <strong className="capitalize">{k}</strong> {v}
            </p>
          ))}
          {r.files.map((type, index) => (
            <Button
              key={index}
              variant="outline"
              onClick={() =>
                run(async () => {
                  const link = document.createElement("a");
                  link.href = (
                    await call("file", { id: r.id, index })
                  ).signedUrl;
                  link.click();
                })
              }
            >
              Download {index + 1} · {type}
            </Button>
          ))}
          <form
            className="mt-4 space-y-3"
            onSubmit={(e) => {
              e.preventDefault();
              const data = Object.fromEntries(new FormData(e.currentTarget));
              run(async () => {
                await call("review", { id: r.id, ...data });
                set((old) =>
                  old.map((item) =>
                    item === r
                      ? {
                          ...item,
                          review_status: String(data.status),
                          notes: String(data.notes),
                        }
                      : item,
                  ),
                );
                tell("Review saved");
              });
            }}
          >
            <select
              name="status"
              aria-label="Review status"
              defaultValue={r.review_status}
            >
              {["submitted", "contacted", "shortlisted", "rejected"].map(
                (s) => (
                  <option key={s}>{s}</option>
                ),
              )}
            </select>
            <textarea
              className="w-full border p-3"
              aria-label="Committee notes"
              placeholder="Committee notes"
              name="notes"
              defaultValue={r.notes}
              maxLength={5000}
            />
            <Button>Save review</Button>
          </form>
        </details>
      ))}
    </section>
  );
}
