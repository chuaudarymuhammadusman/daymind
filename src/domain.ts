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
};
export type Data = {
  profileName?: string;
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
export function plan(
  tasks: Task[],
  day: string,
  now: number,
  area: number,
  rescue: boolean,
  preferLate: boolean,
) {
  const candidates = tasks
    .filter(
      (t) =>
        !t.fixed &&
        !t.done &&
        (area < 0 || t.area === area) &&
        (t.day === day || (rescue && t.day < day)),
    )
    .sort(rank);
  const assigned = tasks.filter((t) => !candidates.includes(t));
  const changes: Task[] = [],
    left: Task[] = [];
  const first = Math.max(8 * 60, Math.ceil(now / 5) * 5);
  for (const t of candidates) {
    let slot: Task | undefined;
    for (const from of preferLate ? [Math.max(first, 840), first] : [first]) {
      for (let start = from; start + t.minutes <= 22 * 60; start += 5) {
        const next = { ...t, day, start };
        if (!overlaps(next, assigned)) {
          slot = next;
          break;
        }
      }
      if (slot) break;
    }
    if (slot) {
      assigned.push(slot);
      changes.push(slot);
    } else {
      left.push(t);
      if (t.day === day) changes.push({ ...t, start: null });
    }
  }
  return { changes: changes.sort(byTime), left };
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
  const free = (next?.start ?? 1440) - now;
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
