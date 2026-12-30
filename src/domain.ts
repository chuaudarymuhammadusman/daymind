export type Area = 0 | 1 | 2 | 3;
export type Task = {
  id: string;
  title: string;
  area: Area;
  day: string;
  start: number | null;
  minutes: number;
  high: boolean;
  fixed: boolean;
  done: boolean;
  due: string;
  sample?: number;
  steps: string[];
};
export type Entry = {
  unlearn?: boolean;
  at: number;
  kind:
    | "add"
    | "edit"
    | "complete"
    | "reopen"
    | "delete"
    | "plan"
    | "focus"
    | "note"
    | "accept"
    | "dismiss";
  text: string;
  task?: string;
  area?: Area;
  minutes?: number;
  sample?: number;
};
export type Memo = {
  id: string;
  title: string;
  area: Area;
  link?: string;
  alarm?: number;
  planned?: boolean;
};
export type Data = {
  chat?: import("./conversation").Chat;
  profileName?: string;
  routine?: Routine;
  still?: boolean;
  landscape?: number;
  v: 1;
  tasks: Task[];
  notes: Memo[];
  events: Entry[];
  demo: boolean;
  lang: "en" | "zh";
  theme: "dark" | "light" | "system";
  memory: boolean;
  prefer: "early" | "late" | "";
  energy: boolean;
  timer?: { end: number; remaining: number; length: number; task?: string };
};
export const pad = (n: number) => String(n).padStart(2, "0");
export const dateKey = (d = new Date()) =>
  [d.getFullYear(), pad(d.getMonth() + 1), pad(d.getDate())].join("-");
export const dateOf = (s: string) => new Date(s + "T12:00:00");
export function shift(day: string, n: number) {
  const d = dateOf(day);
  d.setDate(d.getDate() + n);
  return dateKey(d);
}
export const validDay = (d: string) =>
  /^\d{4}-\d\d-\d\d$/.test(d) && dateKey(dateOf(d)) === d;
export const clock = (m: number) => pad(Math.floor(m / 60)) + ":" + pad(m % 60);
export const parseTime = (v: string) =>
  /^([01]\d|2[0-3]):[0-5]\d$/.test(v) ? +v.slice(0, 2) * 60 + +v.slice(3) : -1;
export const id = () =>
  Date.now().toString(36) + Math.random().toString(36).slice(2);
export const nowMinutes = (d: Date) => d.getHours() * 60 + d.getMinutes();
export function task(title: string, day: string, area: Area = 0): Task {
  return {
    title,
    day,
    area,
    id: id(),
    due: "",
    minutes: 30,
    start: null,
    high: false,
    fixed: false,
    done: false,
    steps: [],
  };
}
export const examples = [
  ["Morning walk", "晨间散步"],
  ["Review design brief", "审阅设计方案"],
  ["Study neural networks", "学习神经网络"],
  ["Team check-in", "团队会议"],
  ["Sketch a new idea", "勾画新想法"],
  ["Plan tomorrow", "规划明天"],
  ["Practice vocabulary", "练习词汇"],
  ["Prepare slides", "准备幻灯片"],
];
export function fresh(demo = true, day = dateKey()): Data {
  const tasks = demo
    ? examples.map(([title], i) => ({
        ...task(
          title,
          shift(day, i >= 6 ? 1 : 0),
          ([2, 0, 1, 0, 2, 3, 1, 0] as Area[])[i],
        ),
        start: [420, 540, 630, 810, 960, 1170, 600, 840][i],
        sample: i,
        minutes: [20, 45, 50, 30, 25, 15, 30, 60][i],
        high: i === 2 || i === 7,
        fixed: i === 3,
        done: i < 2,
      }))
    : [];
  return {
    v: 1,
    tasks,
    notes: [],
    events: [],
    demo,
    theme: "dark",
    lang: "en",
    memory: false,
    prefer: "",
    energy: false,
  };
}
export function overlaps(t: Task, list: Task[]) {
  const s = t.start;
  return (
    s !== null &&
    list.some(
      (x) =>
        x.id !== t.id &&
        x.day === t.day &&
        x.start !== null &&
        s < x.start + x.minutes &&
        x.start < s + t.minutes,
    )
  );
}
export function learned(data: Data) {
  const seen = new Set<string>();
  const records = data.memory
    ? data.events
        .filter((e) => {
          if (
            e.unlearn ||
            e.kind !== "complete" ||
            !e.task ||
            seen.has(e.task) ||
            e.sample !== undefined
          )
            return false;
          seen.add(e.task);
          return true;
        })
        .slice(0, 20)
    : [];
  const n = records.length,
    late = records.filter((e) => new Date(e.at).getHours() >= 14).length;
  const inferred =
    n >= 5 && Math.max(late, n - late) / n >= 0.7
      ? late > n / 2
        ? "late"
        : "early"
      : "";
  return { n, late, inferred, choice: data.prefer || inferred };
}
export const byTime = (a: Task, b: Task) =>
  a.day.localeCompare(b.day) || (a.start ?? 1440) - (b.start ?? 1440);
export function rank(a: Task, b: Task) {
  return (
    (a.due || "9999").localeCompare(b.due || "9999") ||
    Number(b.high) - Number(a.high) ||
    byTime(a, b)
  );
}
export type Routine = {
  wake: number;
  sleep: number;
  lunch: number;
  dinner: number;
  meal: number;
  gap: number;
};
export const standard: Routine = {
  wake: 480,
  sleep: 1320,
  lunch: 750,
  dinner: 1140,
  meal: 45,
  gap: 5,
};
export function meals(r: Routine) {
  return [r.lunch, r.dinner]
    .filter((start) => start >= 0)
    .map((start) => ({ start, end: start + r.meal }));
}
export function validRoutine(r: Routine) {
  return (
    r.wake >= 0 &&
    r.sleep <= 1440 &&
    r.sleep > r.wake &&
    r.gap >= 0 &&
    r.gap <= 60 &&
    r.meal >= 5 &&
    r.meal <= 180 &&
    meals(r).every(({ start, end }) => start >= r.wake && end <= r.sleep) &&
    (r.lunch < 0 || r.dinner < 0 || r.lunch + r.meal <= r.dinner)
  );
}
export function flexible(
  tasks: Task[],
  day: string,
  area: number,
  rescue: boolean,
) {
  return tasks
    .filter(
      (t) =>
        !t.fixed &&
        !t.done &&
        (area < 0 || t.area === area) &&
        (t.day === day || (rescue && t.day < day)),
    )
    .sort(rank);
}
export function plan(
  tasks: Task[],
  day: string,
  now: number,
  area: number,
  rescue: boolean,
  preferLate: boolean,
  r: Routine = { ...standard, lunch: -1, dinner: -1, gap: 0 },
  order: string[] = [],
  excluded: string[] = [],
) {
  const candidates = flexible(tasks, day, area, rescue);
  const ids = new Set(candidates.map((t) => t.id));
  const blocks = tasks.filter(
    (t) => !ids.has(t.id) && t.day === day && t.start !== null,
  );
  blocks.sort(byTime);
  const occupied = blocks.map((t) => ({
    start: t.start! - r.gap,
    end: t.start! + t.minutes + r.gap,
  }));
  const resting = meals(r);
  const conflicts = blocks.filter((t) =>
    resting.some((b) => t.start! < b.end && t.start! + t.minutes > b.start),
  );
  occupied.push(...resting);
  const changes: Task[] = [],
    left: Task[] = [];
  const round = (n: number) => Math.ceil(n / 5) * 5;
  let first = round(Math.max(now, r.wake));
  if (order.length)
    candidates.sort((a, b) => order.indexOf(a.id) - order.indexOf(b.id));
  for (const t of candidates) {
    if (excluded.includes(t.id)) {
      changes.push({ ...t, start: null });
      continue;
    }
    let slot: Task | undefined;
    for (const from of preferLate ? [Math.max(first, 840), first] : [first]) {
      for (let start = from; start + t.minutes <= r.sleep; start += 5) {
        if (
          !occupied.some((b) => start < b.end && start + t.minutes > b.start)
        ) {
          slot = { ...t, day, start };
          break;
        }
      }
      if (slot) break;
    }
    if (slot) {
      const end = slot.start! + t.minutes + r.gap;
      occupied.push({ start: slot.start! - r.gap, end });
      if (order.length) first = round(end);
      changes.push(slot);
    } else {
      left.push(t);
      if (t.day === day) changes.push({ ...t, start: null });
    }
  }
  return { changes: changes.sort(byTime), left, conflicts, blocks };
}
// Only auto-created reminders follow a task. Editing or snoozing one detaches it.
export function syncReminders(notes: Memo[], t: Task) {
  return notes.flatMap((n) => {
    if (!n.planned || n.link !== t.id) return [n];
    if (t.done || t.start === null) return [];
    return [
      {
        ...n,
        title: t.title,
        area: t.area,
        alarm: new Date(t.day + "T" + clock(t.start) + ":00").getTime(),
      },
    ];
  });
}
export function approve(
  d: Data,
  changes: Task[],
  routine: Routine,
  remind: string[],
) {
  const updates = new Map(changes.map((t) => [t.id, t]));
  const tasks = d.tasks.map((t) =>
    t.fixed || t.done ? t : (updates.get(t.id) ?? t),
  );
  const notes = d.notes.filter(
    (n) => !n.planned || !n.link || !updates.has(n.link),
  );
  for (const t of tasks) {
    if (
      updates.has(t.id) &&
      !t.fixed &&
      !t.done &&
      t.start !== null &&
      remind.includes(t.id)
    ) {
      notes.push({
        id: id(),
        title: t.title,
        link: t.id,
        area: t.area,
        planned: true,
        alarm: new Date(t.day + "T" + clock(t.start) + ":00").getTime(),
      });
    }
  }
  return { tasks, notes, routine };
}
export function suggestion(data: Data, day: string, now: number, area: number) {
  const next = data.tasks
    .filter(
      (t) =>
        t.day === day &&
        t.start !== null &&
        t.start + t.minutes > now &&
        !t.done,
    )
    .sort(byTime)[0];
  const r = data.routine ?? standard;
  const rest = meals(r).filter((b) => b.end > now);
  const free =
    now < r.wake
      ? 0
      : Math.max(
          0,
          Math.min(next?.start ?? 1440, r.sleep, ...rest.map((b) => b.start)) -
            now,
        );
  const t = data.tasks
    .filter(
      (t) =>
        !t.done &&
        !t.fixed &&
        t.day <= day &&
        (area < 0 || t.area === area) &&
        t.minutes <= free &&
        (!data.energy || t.minutes <= 25) &&
        !data.events.some(
          (e) =>
            e.kind === "dismiss" &&
            e.task === t.id &&
            dateKey(new Date(e.at)) === day,
        ),
    )
    .sort(rank)[0];
  return { t, free };
}
export function dump(input: string, day: string, area: Area) {
  return input
    .split(/[\n;,，；。]|\s+and\s+/i)
    .map((s) => s.trim())
    .filter(Boolean)
    .map((line) => {
      const dur = line.match(
        /(\d+)\s*(minutes?|mins?|m\b|小时|分钟|hours?|hrs?|h\b)/i,
      );
      const explicit = line.match(/\d{4}-\d{2}-\d{2}/)?.[0];
      const when =
        explicit && validDay(explicit)
          ? explicit
          : /tomorrow|明天/i.test(line)
            ? shift(day, 1)
            : day;
      const title = line
        .replace(dur?.[0] || "", "")
        .replace(
          /\b(urgent|tomorrow|today|high priority)\b|紧急|明天|今天|!/gi,
          "",
        )
        .replace(explicit && validDay(explicit) ? explicit : "", "")
        .trim();
      const minutes = dur
        ? Number(dur[1]) * (/^(h|小时)/i.test(dur[2]) ? 60 : 1)
        : 30;
      return {
        ...task(title || line, when, area),
        minutes: minutes > 0 && minutes <= 720 ? minutes : 30,
        high: /!|urgent|high priority|紧急/i.test(line),
      };
    });
}
export function record(d: Data, e: Omit<Entry, "at">): Data {
  return {
    ...d,
    events: [{ ...e, at: Date.now() }, ...d.events].slice(0, 1000),
  };
}
