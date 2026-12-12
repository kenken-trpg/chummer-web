"use client";
import { RowNotes } from "@/components/character/RowNotes";
import { SlotPicker } from "@/components/character/tabs/gear/vehicle/SlotPicker";
import { HelpTip } from "@/components/help/HelpTip";
import type { VehicleRowProps } from "@/components/character/tabs/gear/vehicle/types";
import { useBookFilter } from "@/lib/character/books";
import { alreadySlotted, dropTree, vehicleInteriorFits } from "@/lib/character/gear";
import { editRow } from "@/lib/character/rows";
import { BoundedNumberInput } from "@/components/character/BoundedNumberInput";

/** Gear carried inside one vehicle — a medkit in the glovebox rather than
 *  anything bolted to the chassis. */
export function VehicleGearRows({
  item,
  catalog,
  character: ch,
  tr,
  ui,
  patch,
  slotPick,
  setSlotPick,
}: VehicleRowProps) {
  const byBook = useBookFilter();
  const interior = byBook(catalog.gear || []).filter(
    (mod) =>
      vehicleInteriorFits(mod) &&
      String(mod.cost || "").trim() !== "0" &&
      !alreadySlotted(mod, item.gear || []),
  );
  return (
    <>
      {(item.gear || []).map((acc) => (
        <div className="muted" key={acc.id} style={{ marginTop: 6 }}>
          <HelpTip
            label={ui("help.open", { label: tr(acc.label || acc.name) })}
            lines={[{ label: ui("help.vehgear.what") }, { label: ui("help.vehgear.rating") }]}
          >
            {ui("help.vehgear.statsLabel")}
          </HelpTip>{" "}
          {tr(acc.label || acc.name)}
          {acc.rating_max > 0 ? ` R${acc.rating}` : ""}
          {acc.included ? ` / ${ui("common.included")}` : ` / ${acc.nuyen.toLocaleString()}¥`}
          {acc.free && !acc.included ? ui("gear.freePurchase") : ""}
          {acc.included ? null : (
            <>
              {" "}
              <button
                className="btn danger"
                onClick={() =>
                  patch({
                    gear: dropTree(ch.gear || [], acc.id),
                  })
                }
              >
                {ui("common.remove")}
              </button>
            </>
          )}
          {acc.rating_max > 0 && !acc.included ? (
            <label>
              {ui("common.rating")}
              <BoundedNumberInput
                min={1}
                max={acc.rating_max}
                value={acc.rating}
                onCommit={(n) =>
                  patch({
                    gear: editRow(ch.gear, acc.id, { rating: n }),
                  })
                }
              />
            </label>
          ) : null}
          <RowNotes
            ch={ch}
            bucket="gear"
            id={acc.id}
            of={tr(acc.label || acc.name)}
            ui={ui}
            patch={patch}
          />
        </div>
      ))}
      <SlotPicker
        pickKey={`${item.id}-gear`}
        rowName={tr(item.name)}
        label={ui("veh.addInteriorGear")}
        options={interior}
        onAdd={(spec) =>
          patch({
            gear: [
              ...(ch.gear || []),
              { gear_id: spec.id, rating: Math.max(1, spec.minrating || 1), parent_id: item.id },
            ],
          })
        }
        tr={tr}
        ui={ui}
        slotPick={slotPick}
        setSlotPick={setSlotPick}
      />
    </>
  );
}
