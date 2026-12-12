"use client";
import { RowNotes } from "@/components/character/RowNotes";
import { HelpTip } from "@/components/help/HelpTip";
import type { TabPanelProps } from "@/components/character/types";
import { editRow } from "@/lib/character/rows";

/** Programs the character owns but has loaded nowhere (Chummer keeps them in
 *  the inventory), with a control to load each into a host that runs it. */
export function LooseProgramRows({
  kind,
  character: ch,
  d,
  tr,
  ui,
  patch,
}: Pick<TabPanelProps, "character" | "d" | "tr" | "ui" | "patch"> & {
  kind: "cyberdecks" | "rccs";
}) {
  const loose = (d.programs || []).filter(
    (prog) => !prog.parent_id && (prog.program_host || "cyberdecks") === kind,
  );
  if (!loose.length) return null;
  // an autosoft runs on an RCC, or on the drone or vehicle itself
  const hosts =
    kind === "cyberdecks"
      ? d.cyberdecks || []
      : [...(d.rccs || []), ...(d.drones || []), ...(d.vehicles || [])];
  const move = (id: string, parentId: string | null) =>
    patch({
      programs: editRow(ch.programs, id, {
        parent_id: parentId,
        ...(kind === "cyberdecks" ? { running: false } : {}),
      }),
    });
  return (
    <div className="cyber-item">
      <div>
        <b>{ui("gear.loosePrograms")}</b>
        {loose.map((prog) => (
          <div
            data-sheet-search={`programs/${prog.id}`}
            className="muted"
            key={prog.id}
            style={{ marginTop: 6 }}
          >
            <HelpTip
              label={ui("help.open", { label: tr(prog.label || prog.name) })}
              lines={[
                { label: ui("help.program.loose") },
                {
                  label: ui(kind === "cyberdecks" ? "help.program.deckSlot" : "help.program.slot"),
                },
                { label: ui("help.program.rating") },
              ]}
            >
              {ui("help.program.statsLabel")}
            </HelpTip>{" "}
            {tr(prog.label || prog.name)}
            {prog.rating_max > 0 ? ` R${prog.rating}` : ""}
            {` / ${prog.nuyen.toLocaleString()}¥`}
            {prog.free ? ui("gear.freePurchase") : ""}{" "}
            {hosts.length ? (
              <label>
                {ui("gear.loadInto")}
                <select value="" onChange={(e) => e.target.value && move(prog.id, e.target.value)}>
                  <option value="">{ui("common.selectShort")}</option>
                  {hosts.map((host) => (
                    <option key={host.id} value={host.id}>
                      {tr(host.name)}
                    </option>
                  ))}
                </select>
              </label>
            ) : null}{" "}
            <button
              className="btn danger"
              onClick={() =>
                patch({ programs: (ch.programs || []).filter((row) => row.id !== prog.id) })
              }
            >
              {ui("common.remove")}
            </button>
            <RowNotes
              ch={ch}
              bucket="programs"
              id={prog.id}
              of={tr(prog.label || prog.name)}
              ui={ui}
              patch={patch}
            />
          </div>
        ))}
      </div>
    </div>
  );
}
