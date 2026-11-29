"use client";
import type { TabPanelProps } from "@/components/character/types";
import { CATS, LETTERS, SUM_TO_TEN_COST } from "@/lib/character/constants";
import { buildMethodPatch } from "@/lib/character/build-method";
import { buildMethodLabel, priorityCellLabel } from "@/lib/character/priority-labels";
import { talentLabel } from "@/lib/character/talent-labels";
import { talentAllowed, talentsFor } from "@/lib/character/metatype-limits";
import { priorityTableFor } from "@/lib/character/priority-table";
import { RangeInput } from "@/components/character/RangeInput";
import { SettingsPicker } from "@/components/character/SettingsPicker";
import { LifeModulesPanel } from "./LifeModulesPanel";
import { HelpTip } from "@/components/help/HelpTip";

export function PriorityTab({
  catalog,
  character: ch,
  d,
  ui,
  tr,
  patch,
  setCharacter,
}: TabPanelProps) {
  const table = priorityTableFor(catalog, ch.settings?.priority_table);

  return (
    <>
      <SettingsPicker catalog={catalog} character={ch} ui={ui} tr={tr} patch={patch} />
      <div className="card">
        <div
          style={{
            display: "flex",
            gap: 8,
            marginBottom: 12,
            flexWrap: "wrap",
            alignItems: "center",
          }}
        >
          <button
            className={`choice ${(ch.build_method || "Priority") === "Priority" ? "selected" : ""}`}
            onClick={() => patch(buildMethodPatch("Priority", ch))}
          >
            {buildMethodLabel("Priority", ui)}
          </button>
          <button
            className={`choice ${(ch.build_method || "Priority") === "SumToTen" ? "selected" : ""}`}
            onClick={() => patch(buildMethodPatch("SumToTen", ch))}
          >
            {buildMethodLabel("SumToTen", ui)}
          </button>
          <button
            className={`choice ${(ch.build_method || "Priority") === "Karma" ? "selected" : ""}`}
            onClick={() => patch(buildMethodPatch("Karma", ch))}
          >
            {buildMethodLabel("Karma", ui)}
          </button>
          <button
            className={`choice ${ch.build_method === "LifeModule" ? "selected" : ""}`}
            onClick={() => patch(buildMethodPatch("LifeModule", ch))}
          >
            {ui("life.method")}
          </button>
          <HelpTip
            label={ui("help.open", { label: ui("help.prio.methodLabel") })}
            lines={[
              { label: ui("help.prio.methodPriority") },
              { label: ui("help.prio.methodSum") },
              { label: ui("help.prio.methodKarma") },
              { label: ui("help.prio.methodLife") },
            ]}
          >
            {""}
          </HelpTip>
          {(ch.build_method || "Priority") === "SumToTen" ? (
            <span className="muted">
              {ui("prio.sumTotal", {
                used: d.sum_to_ten?.used ?? 0,
                max: d.sum_to_ten?.max ?? 10,
              })}
              {" ・ "}A4 / B3 / C2 / D1 / E0
            </span>
          ) : null}
          {["Karma", "LifeModule"].includes(ch.build_method || "Priority") ? (
            <span className="muted">
              {ui("common.karmaPool", { remaining: d.karma.remaining, pool: d.karma.pool })}
              {ui("prio.karmaNuyenRate", {
                rate: d.karma_chargen?.nuyen_per_karma ?? 2000,
                max: d.karma_chargen?.nuyen_karma_max ?? 235,
              })}
            </span>
          ) : (
            <span className="muted">
              {ui("prio.leftoverToNuyen", {
                max: d.karma_chargen?.nuyen_karma_max ?? d.nuyen_karma_max ?? 10,
              })}
            </span>
          )}
        </div>
        {!["Karma", "LifeModule"].includes(ch.build_method || "Priority") ? (
          <HelpTip
            label={ui("help.open", { label: ui("prio.leftoverSliderLabel") })}
            lines={[
              {
                label: ui("help.prio.nuyenRate", {
                  rate: (d.karma_chargen?.nuyen_per_karma || 2000).toLocaleString(),
                }),
              },
              { label: ui("help.prio.nuyenOneWay") },
            ]}
          >
            <label style={{ display: "block", marginBottom: 12 }}>
              {ui("prio.leftoverSlider", {
                k: ch.karma_nuyen || 0,
                nuyen: (
                  (ch.karma_nuyen || 0) * (d.karma_chargen?.nuyen_per_karma || 2000)
                ).toLocaleString(),
              })}
              <RangeInput
                min={0}
                max={d.karma_chargen?.nuyen_karma_max ?? d.nuyen_karma_max ?? 10}
                value={ch.karma_nuyen || 0}
                label={ui("prio.leftoverSliderLabel")}
                onDraft={(value) => setCharacter({ ...ch, karma_nuyen: value })}
                onCommit={(value) => patch({ karma_nuyen: value })}
              />
            </label>
          </HelpTip>
        ) : null}
        {["Karma", "LifeModule"].includes(ch.build_method || "Priority") ? (
          <div style={{ display: "grid", gap: 12 }}>
            <p className="muted">{ui("prio.karmaNote", { pool: d.karma.pool })}</p>
            <label>
              {ui("prio.talent")}
              <select value={ch.talent} onChange={(e) => patch({ talent: e.target.value })}>
                {talentsFor(catalog.karma_talents || [], ch.metatype, ch.talent, catalog).map(
                  (t) => (
                    <option key={t.name} value={t.name}>
                      {talentLabel(t.name, t.label, ui)}
                      {t.magic ? ` / MAG` : ""}
                      {t.resonance ? ` / RES` : ""}
                    </option>
                  ),
                )}
              </select>
            </label>
            {/* The help sits on the heading only: wrapped around the slider too,
                HelpTip's inline-flex shrank the track to a few hundred pixels
                and its 236 stops' numbers ran together. Not a <label>, which
                would point at the "?" button rather than the slider; the slider
                carries its own name. */}
            <div>
              <HelpTip
                label={ui("help.open", { label: ui("prio.karmaSliderLabel") })}
                lines={[
                  {
                    label: ui("help.prio.nuyenRate", {
                      rate: (d.karma_chargen?.nuyen_per_karma || 2000).toLocaleString(),
                    }),
                  },
                  { label: ui("help.prio.nuyenOneWay") },
                ]}
              >
                {ui("prio.karmaSlider", {
                  k: ch.karma_nuyen || 0,
                  nuyen: (
                    (ch.karma_nuyen || 0) * (d.karma_chargen?.nuyen_per_karma || 2000)
                  ).toLocaleString(),
                })}
              </HelpTip>
              <RangeInput
                min={0}
                max={d.karma_chargen?.nuyen_karma_max ?? 235}
                value={ch.karma_nuyen || 0}
                label={ui("prio.karmaSliderLabel")}
                onDraft={(value) => setCharacter({ ...ch, karma_nuyen: value })}
                onCommit={(value) => patch({ karma_nuyen: value })}
              />
            </div>
            {d.karma_chargen ? (
              <div className="muted" style={{ display: "grid", gap: 4 }}>
                <div>
                  {ui("prio.breakdownA", {
                    meta: d.karma_chargen.metatype,
                    attrs: d.karma_chargen.attributes,
                    skills: d.karma_chargen.skills,
                    knowledge: d.karma_chargen.knowledge,
                    specs: d.karma_chargen.specializations,
                  })}
                </div>
                <div>
                  {ui("prio.breakdownB", {
                    qualities: d.karma_chargen.qualities,
                    nuyenKarma: d.karma_chargen.nuyen_karma,
                    other: d.karma_chargen.other,
                  })}
                </div>
              </div>
            ) : null}
          </div>
        ) : (
          <>
            {/* 6 columns of cards: ~580px at its narrowest, wider than a phone.
                It scrolls itself rather than widening the page, as the merge
                breakdown in the settings does. */}
            <div className="table-scroll">
              <table>
                <thead>
                  <tr>
                    <th></th>
                    {LETTERS.map((l) => (
                      <th key={l}>
                        {l}
                        {(ch.build_method || "Priority") === "SumToTen"
                          ? ` (${d.sum_to_ten?.costs?.[l] ?? SUM_TO_TEN_COST[l]})`
                          : ""}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {CATS.map((cat) => (
                    <tr key={cat.key}>
                      <td className="rowhead">{ui(cat.label)}</td>
                      {LETTERS.map((letter) => {
                        const cell = table[cat.key][letter];
                        const sumMode = (ch.build_method || "Priority") === "SumToTen";
                        const takenBy = sumMode
                          ? undefined
                          : CATS.find((c) => ch.priorities[c.key] === letter && c.key !== cat.key);
                        return (
                          <td key={letter}>
                            <button
                              className={`choice ${ch.priorities[cat.key] === letter ? "selected" : ""}`}
                              onClick={() => {
                                const next = { ...ch.priorities };
                                if (!sumMode && takenBy) next[takenBy.key] = next[cat.key];
                                next[cat.key] = letter;
                                const extra: Record<string, unknown> = { priorities: next };
                                if (cat.key === "Talent") {
                                  // What this metatype may take: an A.I. only its
                                  // own talent, at E too, where everyone else is
                                  // Mundane.
                                  const allowed = table.Talent[letter].talents.filter((t) =>
                                    talentAllowed(t, ch.metatype, catalog),
                                  );
                                  const options = allowed.filter((t) => t.name !== "Mundane");
                                  extra.talent = options.some((t) => t.name === ch.talent)
                                    ? ch.talent
                                    : (options[0] ?? allowed[0])?.name || "Mundane";
                                }
                                patch(extra);
                              }}
                            >
                              {cell?.name
                                ? priorityCellLabel(cell.name.replace(/^[A-E]\s*-\s*/, ""), ui)
                                : letter}
                            </button>
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="muted">
              <HelpTip
                label={ui("help.open", { label: ui("help.prio.statsLabel") })}
                lines={[
                  { label: ui("help.prio.attrCell") },
                  { label: ui("help.prio.special") },
                  { label: ui("help.prio.skillCell") },
                  { label: ui("help.prio.magicCell") },
                  ...((ch.build_method || "Priority") === "Priority"
                    ? [{ label: ui("help.prio.swap") }]
                    : []),
                ]}
              >
                {ui("help.prio.statsLabel")}
              </HelpTip>{" "}
              {(ch.build_method || "Priority") === "SumToTen"
                ? ui("prio.sumHint")
                : ui("prio.priorityHint")}
            </p>
          </>
        )}
      </div>
      {ch.build_method === "LifeModule" && (
        <LifeModulesPanel catalog={catalog} character={ch} ui={ui} patch={patch} tr={tr} />
      )}
    </>
  );
}
