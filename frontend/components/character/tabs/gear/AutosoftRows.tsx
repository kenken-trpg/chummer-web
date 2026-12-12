"use client";
import { RowNotes } from "@/components/character/RowNotes";
import { HelpTip } from "@/components/help/HelpTip";
import { AddonSelect } from "@/components/character/AddonSelect";
import { catalogExtraOptions } from "@/lib/character/gear";
import type { TabPanelProps } from "@/components/character/types";
import { trAs } from "@/lib/ui-strings";
import { useBookFilter } from "@/lib/character/books";
import { editRow } from "@/lib/character/rows";
import { BoundedNumberInput } from "@/components/character/BoundedNumberInput";

/** The autosofts on one host — an RCC that shares them, or a drone or
 *  vehicle that runs them itself — with their picks, and the control that
 *  loads another. */
export function AutosoftRows({
  hostId,
  hostName,
  catalog,
  character: ch,
  d,
  tr,
  ui,
  patch,
}: Pick<TabPanelProps, "catalog" | "character" | "d" | "tr" | "ui" | "patch"> & {
  hostId: string;
  hostName: string;
}) {
  const byBook = useBookFilter();
  const programOptions = (id: string) => catalogExtraOptions(catalog.programs, id);
  return (
    <>
      {(d.programs || [])
        .filter((prog) => prog.parent_id === hostId)
        .map((prog) => (
          <div
            data-sheet-search={`programs/${prog.id}`}
            className="muted"
            key={prog.id}
            style={{ marginTop: 6 }}
          >
            <HelpTip
              label={ui("help.open", { label: tr(prog.label || prog.name) })}
              lines={[{ label: ui("help.program.slot") }, { label: ui("help.program.rating") }]}
            >
              {ui("help.program.statsLabel")}
            </HelpTip>{" "}
            {tr(prog.label || prog.name)}
            {prog.rating_max > 0 ? ` R${prog.rating}` : ""}
            {` / ${prog.nuyen.toLocaleString()}¥`}
            {prog.free ? ui("gear.freePurchase") : ""}{" "}
            <button
              className="btn danger"
              onClick={() =>
                patch({
                  programs: (ch.programs || []).filter((row) => row.id !== prog.id),
                })
              }
            >
              {ui("common.remove")}
            </button>
            {prog.rating_max > 0 ? (
              <label>
                {ui("common.rating")}
                <BoundedNumberInput
                  min={1}
                  max={prog.rating_max}
                  value={prog.rating}
                  onCommit={(n) =>
                    patch({
                      programs: editRow(ch.programs, prog.id, { rating: n }),
                    })
                  }
                />
              </label>
            ) : null}
            {prog.extra_kind === "skill" ? (
              <label>
                {ui("common.skill")}
                <select
                  value={prog.extra || ""}
                  onChange={(e) =>
                    patch({
                      programs: editRow(ch.programs, prog.id, { extra: e.target.value }),
                    })
                  }
                >
                  <option value="">{ui("common.selectShort")}</option>
                  {programOptions(prog.gear_id).map((name) => (
                    <option key={name} value={name}>
                      {trAs(tr, prog.extra_skill_kind, name)}
                    </option>
                  ))}
                </select>
              </label>
            ) : null}
            {prog.extra_kind === "group" ? (
              <label>
                {ui("common.group")}
                <select
                  value={prog.extra || ""}
                  onChange={(e) =>
                    patch({
                      programs: editRow(ch.programs, prog.id, { extra: e.target.value }),
                    })
                  }
                >
                  <option value="">{ui("common.selectShort")}</option>
                  {programOptions(prog.gear_id).map((name) => (
                    <option key={name} value={name}>
                      {trAs(tr, prog.extra_skill_kind, name)}
                    </option>
                  ))}
                </select>
              </label>
            ) : null}
            {prog.extra_kind === "text" ? (
              <label>
                {ui("common.target")}
                <input
                  list={`prog-extra-${prog.id}`}
                  value={prog.extra || ""}
                  onChange={(e) =>
                    patch({
                      programs: editRow(ch.programs, prog.id, { extra: e.target.value }),
                    })
                  }
                />
                <datalist id={`prog-extra-${prog.id}`}>
                  {programOptions(prog.gear_id)
                    .slice(0, 80)
                    .map((name) => (
                      <option key={name} value={name} />
                    ))}
                </datalist>
              </label>
            ) : null}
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
      <AddonSelect
        rowName={hostName}
        prompt={ui("gear.addAutosoft")}
        tr={tr}
        options={byBook(catalog.programs || []).filter(
          (prog) =>
            prog.program_host === "rccs" &&
            (prog.needs_extra ||
              !(d.programs || []).some(
                (row) => row.parent_id === hostId && row.gear_id === prog.id,
              )),
        )}
        extraFor={(prog) => {
          if (prog.extra_kind === "skill") {
            return { label: ui("common.skill"), values: prog.extra_options || [] };
          }
          if (prog.extra_kind === "group") {
            return { label: ui("common.group"), values: prog.extra_options || [] };
          }
          // a vehicle autosoft names a model, which is not a closed set
          if (prog.extra_kind === "text") {
            return {
              label: ui("common.target"),
              values: prog.extra_options || [],
              freeText: true,
            };
          }
          return null;
        }}
        onAdd={(prog, extra) =>
          patch({
            programs: [
              ...(ch.programs || []),
              {
                gear_id: prog.id,
                rating: Math.max(1, prog.minrating || 1),
                parent_id: hostId,
                extra,
              },
            ],
          })
        }
      />
    </>
  );
}
