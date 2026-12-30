import React, { useState } from "react";
import { View } from "react-native";
import { Label, row, Surface, Tap, useSkin } from "./Aurora";
import {
  approve,
  clock,
  flexible,
  learned,
  parseTime,
  plan,
  standard,
  validDay,
  validRoutine,
  type Data,
  type Routine,
  type Task,
} from "./domain";

function fields(r: Routine) {
  return {
    wake: clock(r.wake),
    sleep: clock(r.sleep),
    lunch: r.lunch < 0 ? "" : clock(r.lunch),
    dinner: r.dinner < 0 ? "" : clock(r.dinner),
    meal: String(r.meal),
    gap: String(r.gap),
  };
}
function toggle(ids: string[], id: string) {
  return ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id];
}
const wrap = { ...row, flexWrap: "wrap", gap: 7 } as const;
export function PlanReview({
  data,
  today,
  minute,
  area,
  rescue,
  name,
  apply,
  add,
  field,
  chip,
  button,
}: {
  data: Data;
  today: string;
  minute: number;
  area: number;
  rescue: boolean;
  name: (t: Task) => string;
  apply: (value: ReturnType<typeof approve>) => void;
  add: (fixed: boolean) => void;
  field: (
    label: string,
    value: string,
    update: (v: string) => void,
    hint?: string,
  ) => React.ReactNode;
  chip: (
    label: string,
    selected: boolean,
    action: () => void,
  ) => React.ReactNode;
  button: (label: string, action: () => void) => React.ReactNode;
}) {
  const { p, zh } = useSkin(),
    l = (en: string, cn: string) => (zh ? cn : en);
  const [draft, set] = useState(() => fields(data.routine ?? standard));
  const [expanded, expand] = useState(false);
  const [removed, remove] = useState<string[]>([]);
  const [order, sort] = useState<string[]>([]);
  const [remind, alarm] = useState(() =>
    data.notes.filter((n) => n.planned && n.link).map((n) => n.link!),
  );
  const [editing, edit] = useState("");
  const [edits, update] = useState<
    Record<string, { minutes: string; due: string; high: boolean }>
  >({});
  const number = (s: string) => (/^\d{1,3}$/.test(s) ? Number(s) : -1);
  const routine: Routine = {
    wake: parseTime(draft.wake),
    sleep: parseTime(draft.sleep),
    lunch: draft.lunch ? parseTime(draft.lunch) : -1,
    dinner: draft.dinner ? parseTime(draft.dinner) : -1,
    meal: number(draft.meal),
    gap: number(draft.gap),
  };
  const valid =
    validRoutine(routine) &&
    (!draft.lunch || routine.lunch >= 0) &&
    (!draft.dinner || routine.dinner >= 0);
  const tasks = data.tasks.map((t) => {
    const v = edits[t.id];
    if (!v) return t;
    return { ...t, high: v.high, due: v.due, minutes: number(v.minutes) };
  });
  const invalid = tasks.some(
    (t) =>
      edits[t.id] &&
      (t.minutes < 1 || t.minutes > 720 || (t.due && !validDay(t.due))),
  );
  const candidates = flexible(tasks, today, area, rescue);
  if (order.length)
    candidates.sort((a, b) => order.indexOf(a.id) - order.indexOf(b.id));
  const late = learned(data).choice === "late";
  const result =
    valid && !invalid
      ? plan(tasks, today, minute, area, rescue, late, routine, order, removed)
      : null;
  function move(i: number, delta: number) {
    const ids = candidates.map((t) => t.id);
    ids.splice(i + delta, 0, ...ids.splice(i, 1));
    sort(ids);
  }
  const input = (k: keyof Routine, label: string) => (
    <View style={{ flex: 1, minWidth: 108 }}>
      {field(
        label,
        draft[k],
        (value) => set({ ...draft, [k]: value }),
        k === "meal" || k === "gap" ? "0" : "HH:MM",
      )}
    </View>
  );
  const conflict = (t: Task) => result?.conflicts.includes(t);
  const soft = (text: string) => (
    <Label size={13} weight={0} color={p.sub}>
      {text}
    </Label>
  );
  return (
    <>
      {!candidates.length && (
        <Label size={18} weight={2}>
          {l("What do you need to do today?", "今天需要做什么？")}
        </Label>
      )}
      {soft(
        l(
          "Fixed and finished blocks stay put. Deadlines come first, then high priority. Move a task to set your own order.",
          "固定和已完成日程不变。截止日期优先，其次是高优先级。上下移动可自定顺序。",
        ),
      )}
      {late && soft(l("Afternoon preference applied", "已应用下午偏好"))}
      <Surface style={{ padding: 13, gap: 9 }}>
        <Tap
          label={l("Day settings", "作息设置")}
          action={() => expand(!expanded)}
          style={{ alignItems: "flex-start" }}
        >
          <Label weight={2} color={p.accent}>
            {l("Day settings", "作息设置")} · {draft.wake}–{draft.sleep}{" "}
            {expanded ? "−" : "+"}
          </Label>
          <Label size={13} color={p.sub}>
            {l("Lunch ", "午餐 ")}
            {draft.lunch || "—"} · {l("Dinner ", "晚餐 ")}
            {draft.dinner || "—"} · {draft.meal}
            {l(" min each", " 分钟")}
          </Label>
          <Label size={13} color={p.sub}>
            {draft.gap}
            {l(" min between tasks", " 分钟任务间隔")}
          </Label>
        </Tap>
        {expanded && (
          <>
            <View style={wrap}>
              {input("wake", l("Wake", "起床"))}
              {input("sleep", l("Sleep", "睡觉"))}
            </View>
            <View style={wrap}>
              {input("lunch", l("Lunch", "午餐"))}
              {input("dinner", l("Dinner", "晚餐"))}
            </View>
            <View style={wrap}>
              {input("meal", l("Meal minutes", "用餐分钟"))}
              {input("gap", l("Break minutes", "休息分钟"))}
            </View>
            {soft(
              l(
                "Use 24-hour time within one day. Clear a meal time to skip it. Meals take 5–180 min and breaks 0–60 min.",
                "使用同日 24 小时制。清空用餐时间可跳过。用餐 5–180 分钟，休息 0–60 分钟。",
              ),
            )}
            {chip(l("Default hours", "默认作息"), false, () =>
              set(fields(standard)),
            )}
          </>
        )}
        {!valid && (
          <Label color={p.warn}>
            {l(
              "Check times and durations. Meals must fit between wake and sleep, in order.",
              "请检查时间和时长。用餐需在起床和睡觉之间并按顺序。",
            )}
          </Label>
        )}
      </Surface>
      {result?.blocks.map((t) => (
        <View key={t.id}>
          <Label color={conflict(t) ? p.warn : p.sub}>
            {clock(t.start!)}–{clock(t.start! + t.minutes)} · {name(t)} ·{" "}
            {t.done
              ? l("Done", "已完成")
              : t.fixed
                ? l("Fixed", "固定")
                : l("Other workspace", "其他工作区")}
          </Label>
          {conflict(t) && (
            <Label color={p.warn}>
              {l(
                "Overlaps a meal. Adjust the meal time or skip it. This block stays put.",
                "与用餐冲突，请调整用餐时间或跳过。此日程保留。",
              )}
            </Label>
          )}
        </View>
      ))}
      {!candidates.length ? (
        <>
          {soft(
            l(
              "No flexible tasks here. Add a duration, priority and deadline, or enter a fixed appointment with its start time.",
              "没有可安排的任务。添加时长、优先级和截止日期，或输入固定预约的开始时间。",
            ),
          )}
          {button(l("Add a task", "添加任务"), () => add(false))}
          {button(l("Add appointment", "添加预约"), () => add(true))}
        </>
      ) : (
        <>
          <Label size={17} weight={2}>
            {order.length
              ? l("Your order", "自定顺序")
              : l("Priority order", "优先顺序")}
          </Label>
          {soft(
            l(
              "Remove clears the time, keeping the task. Start reminders appear only while DayMind is open. Edit them later in Reminders.",
              "移除只清空时间，保留任务。开始提醒仅在应用打开时显示，之后可在提醒中编辑。",
            ),
          )}
          {candidates.map((t, i) => {
            const old = data.tasks.find((x) => x.id === t.id)!;
            const next = result?.changes.find((x) => x.id === t.id);
            const off = removed.includes(t.id);
            const values = edits[t.id] ?? {
              minutes: String(t.minutes),
              due: t.due,
              high: t.high,
            };
            const patch = (v: Partial<typeof values>) =>
              update({ ...edits, [t.id]: { ...values, ...v } });
            return (
              <Surface key={t.id} style={{ padding: 13, gap: 8 }}>
                <Label size={16} weight={2}>
                  {i + 1} · {name(t)}
                </Label>
                {soft(
                  (old.day !== today ? old.day + " · " : "") +
                    (old.start === null
                      ? l("Unscheduled", "未安排")
                      : clock(old.start)) +
                    " · " +
                    values.minutes +
                    l(" min", " 分钟") +
                    (t.high ? l(" · High", " · 优先") : "") +
                    (t.due ? l(" · Due ", " · 截止 ") + t.due : ""),
                )}
                {result && (
                  <Label
                    color={off ? p.sub : next?.start != null ? p.mint : p.warn}
                    weight={2}
                  >
                    {off
                      ? l("Removed from schedule", "已移出计划")
                      : next?.start != null
                        ? "→ " +
                          clock(next.start) +
                          "–" +
                          clock(next.start + t.minutes)
                        : l(
                            "Won’t fit before sleep around reserved blocks. Stays on the task list.",
                            "剩余时段不足，保留在任务列表。",
                          )}
                  </Label>
                )}
                <View style={wrap}>
                  {i > 0 && (
                    <Tap
                      label={l("Move up ", "上移 ") + name(t)}
                      action={() => move(i, -1)}
                    >
                      <Label size={20} color={p.accent}>
                        ↑
                      </Label>
                    </Tap>
                  )}
                  {i < candidates.length - 1 && (
                    <Tap
                      label={l("Move down ", "下移 ") + name(t)}
                      action={() => move(i, 1)}
                    >
                      <Label size={20} color={p.accent}>
                        ↓
                      </Label>
                    </Tap>
                  )}
                  {chip(l("Edit", "编辑"), editing === t.id, () =>
                    edit(editing === t.id ? "" : t.id),
                  )}
                  {chip(
                    off ? l("Restore", "恢复") : l("Remove", "移除"),
                    off,
                    () => remove(toggle(removed, t.id)),
                  )}
                  {!off &&
                    next?.start != null &&
                    chip(
                      l("Remind at start", "开始时提醒"),
                      remind.includes(t.id),
                      () => alarm(toggle(remind, t.id)),
                    )}
                </View>
                {editing === t.id && (
                  <>
                    {field(l("Minutes", "分钟"), values.minutes, (minutes) =>
                      patch({ minutes }),
                    )}
                    {field(
                      l("Deadline", "截止日期"),
                      values.due,
                      (due) => patch({ due }),
                      "YYYY-MM-DD",
                    )}
                    {chip(l("High priority", "高优先级"), values.high, () =>
                      patch({ high: !values.high }),
                    )}
                  </>
                )}
              </Surface>
            );
          })}
          {invalid && (
            <Label color={p.warn}>
              {l(
                "Check deadlines and durations (1–720 minutes).",
                "请检查截止日期和时长（1–720 分钟）。",
              )}
            </Label>
          )}
          {chip(l("Reset preview", "重置预览"), false, () => {
            sort([]);
            remove([]);
            update({});
            edit("");
            set(fields(data.routine ?? standard));
            alarm(
              data.notes.filter((n) => n.planned && n.link).map((n) => n.link!),
            );
          })}
          {result?.conflicts.some(
            (t) => !t.done && t.start! + t.minutes > minute,
          ) && (
            <Label color={p.warn}>
              {l(
                "Resolve meal conflicts in Day settings before applying.",
                "请先在作息设置中解决用餐冲突。",
              )}
            </Label>
          )}
          {result &&
            !result.conflicts.some(
              (t) => !t.done && t.start! + t.minutes > minute,
            ) &&
            result.changes.length > 0 &&
            button(l("Apply schedule", "确认计划"), () =>
              apply(approve(data, result.changes, routine, remind)),
            )}
        </>
      )}
    </>
  );
}
