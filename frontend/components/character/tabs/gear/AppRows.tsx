"use client";
import { RowNotes } from "@/components/character/RowNotes";
import { HelpTip } from "@/components/help/HelpTip";
import { AddonSelect } from "@/components/character/AddonSelect";
import { PriceField } from "@/components/character/tabs/gear/PriceField";
import { catalogExtraOptions } from "@/lib/character/gear";
import type { TabPanelProps } from "@/components/character/types";
import { trAs } from "@/lib/ui-strings";
import { useBookFilter } from "@/lib/character/books";
import { editRow } from "@/lib/character/rows";
import { BoundedNumberInput } from "@/components/character/BoundedNumberInput";

/**
 * The apps on one device and the select to add more. A commlink runs them,
 * and so do a cyberdeck and an RCC — Chummer lets any of the three hold
 * `Software` (BLUE's RCC carries Swarm).
 */
export function AppRows({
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
  const appOptions = (id: string) => catalogExtraOptions(catalog.apps, id);
  return (
    <>
      {(d.apps || [])
        .filter((app) => app.parent_id === hostId)
        .map((app) => (
          <div
            data-sheet-search={`apps/${app.id}`}
            className="muted"
            key={app.id}
            style={{ marginTop: 6 }}
          >
            <HelpTip
              label={ui("help.open", { label: tr(app.label || app.name) })}
              lines={[{ label: ui("help.program.slot") }, { label: ui("help.program.rating") }]}
            >
              {ui("help.program.statsLabel")}
            </HelpTip>{" "}
            {tr(app.label || app.name)}
            {app.included
              ? ` / ${ui("common.included")}`
              : app.nuyen || app.free
                ? ` / ${app.nuyen.toLocaleString()}¥`
                : ""}
            {app.free && !app.included ? ui("gear.freePurchase") : ""}{" "}
            <button
              className="btn danger"
              onClick={() =>
                patch({
                  apps: (ch.apps || []).filter((row) => row.id !== app.id),
                })
              }
            >
              {ui("common.remove")}
            </button>
            <PriceField
              range={app.cost_range}
              value={
                (ch.apps || []).find((row) => row.id === app.id)?.cost ?? app.cost_range?.[0] ?? 0
              }
              label={tr(app.label || app.name)}
              ui={ui}
              onChange={(cost) =>
                patch({
                  apps: editRow(ch.apps, app.id, { cost }),
                })
              }
            />
            {app.rating_max > 0 ? (
              <label>
                {ui("common.rating")}
                <BoundedNumberInput
                  min={1}
                  max={app.rating_max}
                  value={app.rating}
                  onCommit={(n) =>
                    patch({
                      apps: editRow(ch.apps, app.id, { rating: n }),
                    })
                  }
                />
              </label>
            ) : null}
            {app.extra_kind === "skill" ? (
              <label>
                {ui("common.skill")}
                <select
                  value={app.extra || ""}
                  onChange={(e) =>
                    patch({
                      apps: editRow(ch.apps, app.id, { extra: e.target.value }),
                    })
                  }
                >
                  <option value="">{ui("common.selectShort")}</option>
                  {appOptions(app.gear_id).map((name) => (
                    <option key={name} value={name}>
                      {trAs(tr, app.extra_skill_kind, name)}
                    </option>
                  ))}
                </select>
              </label>
            ) : null}
            {app.extra_kind === "text" ? (
              <label>
                {ui("common.target")}
                <input
                  value={app.extra || ""}
                  onChange={(e) =>
                    patch({
                      apps: editRow(ch.apps, app.id, { extra: e.target.value }),
                    })
                  }
                />
              </label>
            ) : null}
            <RowNotes
              ch={ch}
              bucket="apps"
              id={app.id}
              of={tr(app.label || app.name)}
              ui={ui}
              patch={patch}
            />
          </div>
        ))}
      <AddonSelect
        rowName={tr(hostName)}
        prompt={ui("gear.addApp")}
        tr={tr}
        options={byBook(catalog.apps || []).filter(
          (app) =>
            app.needs_extra ||
            !(d.apps || []).some((row) => row.parent_id === hostId && row.gear_id === app.id),
        )}
        extraFor={(app) =>
          app.extra_kind === "skill"
            ? { label: ui("common.skill"), values: app.extra_options || [] }
            : null
        }
        onAdd={(app, extra) =>
          patch({
            apps: [
              ...(ch.apps || []),
              {
                gear_id: app.id,
                rating: Math.max(1, app.minrating || 1),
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
