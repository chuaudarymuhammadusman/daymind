import { answer, prompts } from "./assistant.ts";
import {
  clock,
  dateOf,
  learned,
  meals,
  parseTime,
  plan,
  shift,
  standard,
  task,
  validDay,
  validRoutine,
  type Area,
  type Data,
  type Memo,
  type Routine,
  type Task,
} from "./domain.ts";

type Span = { start: number; end: number };
export type Draft = {
  title: string;
  area: Area;
  day?: string;
  from?: number;
  to?: number;
  minutes?: number;
  due?: string;
  by?: number;
  busy: Span[];
  routine: Routine;
  checked: boolean;
  high: boolean;
  remind: boolean;
};
type Turn = { user: string; reply: string };
export type Chat = {
  turns: Turn[];
  draft?: Draft;
  last?: { tasks: Task[]; notes: Memo[]; draft: Draft };
};
export const addTurn = (chat: Chat, user: string, reply: string): Chat => ({
  ...chat,
  turns: [...chat.turns, { user, reply }].slice(-30),
});
export function missing(v: Draft) {
  if (!v.title) return "title";
  if (!v.day) return "day";
  if (v.from === undefined || v.to === undefined) return "hours";
  if (!v.minutes) return "minutes";
  if (v.due === undefined) return "due";
  if (!v.checked) return "constraints";
  return "ready";
}
const language = (d: Data) => (en: string, zh: string) =>
  d.lang === "zh" ? zh : en;
export function nextQuestion(v: Draft, d: Data): [string, string[]] {
  const l = language(d),
    r = v.routine;
  const available = d.tasks.filter(
    (t) => t.day === v.day && t.start !== null,
  ).length;
  switch (missing(v)) {
    case "title":
      return [
        l("What do you need to do?", "你需要做什么？"),
        [l("Study for an exam", "准备考试"), l("Write a report", "撰写报告")],
      ];
    case "day":
      return [
        l("Which day works for ", "哪天安排 ") +
          v.title +
          l(
            "? You can include your free hours too.",
            "？也可以告诉我空闲时间。",
          ),
        [l("Today", "今天"), l("Tomorrow", "明天")],
      ];
    case "hours":
      return [
        l("When are you free on ", "什么时候有空？日期 ") +
          v.day +
          l("? I’ll protect the ", "。我会保留 ") +
          available +
          l(
            " scheduled blocks. Try 09:00–17:00.",
            " 个已有时段，例如 09:00–17:00。",
          ),
        [
          clock(r.wake) + "–" + clock(r.sleep),
          l("Morning", "上午"),
          l("Afternoon", "下午"),
          l("Evening", "晚上"),
        ],
      ];
    case "minutes":
      return [
        l(
          "How much working time do you need, excluding breaks?",
          "不含休息，需要多长时间？",
        ),
        [30, 60, 90, 120].map((n) => n + l(" min", " 分钟")),
      ];
    case "due":
      return [
        l(
          "Do you have a deadline? Give a date or a finish time, like “by 16:00”.",
          "有截止时间吗？输入日期或结束时间，如“截止 16:00”。",
        ),
        [l("No deadline", "无截止日期"), l("By ", "截止 ") + clock(v.to!)],
      ];
    case "constraints":
      return [
        l(
          "Any other commitments or changes to meals and breaks? Try “busy 14:00–15:00, 10 min breaks”. I’ll keep your existing calendar times.",
          "有其他安排或想调整用餐和休息吗？例如“忙 14:00–15:00，休息10分钟”。已有日程将保留。",
        ),
        [
          l("Use defaults", "使用默认值"),
          l("10 min breaks", "休息10分钟"),
          l("No other plans", "无其他安排"),
        ],
      ];
    default:
      return [
        l(
          "Here’s a draft. Change it below or tell me what to adjust before you approve.",
          "这是草稿。确认前可在下方编辑或告诉我要调整什么。",
        ),
        [
          l("10 min breaks", "休息10分钟"),
          l("Tomorrow", "明天"),
          l("90 min", "90 分钟"),
        ],
      ];
  }
}
export function suggestions(d: Data, today: string) {
  const l = language(d);
  return d.chat?.draft
    ? nextQuestion(d.chat.draft, d)[1]
    : [l("Plan a study session", "安排学习时间"), ...prompts(d, today)];
}
const fix = (s: string) =>
  s
    .replace(
      /\b(shedule|schedual|schdule|scheduel|schedul|scedule|skedule|timetable)\b/gi,
      "schedule",
    )
    .replace(/\b(plann|paln|plna)\b/gi, "plan")
    .replace(/\b(tommorow|tomorow|tommorrow|tmrw)\b/gi, "tomorrow")
    .replace(/\b(stduy|studdy)\b/gi, "study")
    .replace(
      /\b(one|two|three|four|five|six)\s+(?=hours?|hrs?\b)/gi,
      (_, n) =>
        String(
          ["", "one", "two", "three", "four", "five", "six"].indexOf(
            n.toLowerCase(),
          ),
        ) + " ",
    );
const timePattern = String.raw`\d{1,2}(?::\d\d)?\s*(?:am|pm)?`;
const range = new RegExp(
  "(" +
    timePattern +
    ")\\s*(?:-|–|—|to|until|and|至|到)\\s*(" +
    timePattern +
    ")",
  "i",
);
function time(s: string) {
  const m = s.trim().match(/^(\d{1,2})(?::(\d\d))?\s*(am|pm)?$/i);
  if (!m || (m[3] && (+m[1] < 1 || +m[1] > 12))) return -1;
  const h = m[3]
    ? (+m[1] % 12) + (m[3].toLowerCase() === "pm" ? 12 : 0)
    : +m[1];
  return parseTime(String(h).padStart(2, "0") + ":" + (m[2] ?? "00"));
}
function readDay(s: string, today: string) {
  const date = s.match(/\d{4}-\d\d-\d\d/)?.[0];
  if (date) return date;
  if (/tomorrow|明天/i.test(s)) return shift(today, 1);
  if (/today|今天|tonight/i.test(s)) return today;
  const weekday = [
    "sunday",
    "monday",
    "tuesday",
    "wednesday",
    "thursday",
    "friday",
    "saturday",
  ].findIndex((day) => s.toLowerCase().includes(day));
  if (weekday >= 0)
    return shift(
      today,
      (weekday - dateOf(today).getDay() + 7) % 7 || (/next/i.test(s) ? 7 : 0),
    );
}
const planning =
  /\b(plan|schedule|organize|arrange|book|fit in|make time|block time|set aside)\b|安排|规划|计划/i;
function subject(s: string) {
  return s
    .replace(
      /^.*?\b(?:schedule|plan|organize|arrange|book|fit in|make time|block time|set aside)\b/i,
      "",
    )
    .replace(
      /^(?:(?:\s+|^)(?:a|my|schedule|for|me|to|the|please|on|at|from|between|an|of)\b)+/i,
      "",
    )
    .replace(/^(请|帮我|给我|安排|规划|计划|一个|为)+/, "")
    .replace(/(?:\b(?:and|from|on|for|at|by|between|with|to)\b[ ,.]*)+$/i, "")
    .replace(/^[, .?!，。]+|[, .?!，。]+$/g, "")
    .trim();
}
function asNew(d: Data, area: Area): Draft {
  return {
    title: "",
    area,
    busy: [],
    routine: { ...(d.routine ?? standard) },
    checked: !!d.routine,
    high: false,
    remind: false,
  };
}
export function respond(
  input: string,
  d: Data,
  today: string,
  area: Area,
  name: (t: Task) => string,
): Chat {
  const chat = d.chat ?? { turns: [] },
    l = language(d);
  const user = input.trim().slice(0, 600);
  const reply = (text: string, draft = chat.draft) =>
    addTurn({ ...chat, draft }, user, text);
  let s = fix(user)
    .replace(
      /^(?:please )?(?:(?:i (?:need|want|have|would like) to|help me(?: to)?) )?(study|learn|revise)\s+(.+)/i,
      "schedule $1 $2",
    )
    .replace(/\bstudy (?:plan|schedule) (?:for|on) /i, "schedule study ");
  if (/^(no|nope|none|没有|不用)[.!。]?$/i.test(s) && chat.draft) {
    if (missing(chat.draft) === "due") s = "no deadline";
    else if (missing(chat.draft) === "constraints") s = "use defaults";
  }
  if (/^(cancel|never mind|stop|取消|放弃)$/i.test(s))
    return addTurn(
      { ...chat, draft: undefined },
      user,
      l(
        "Draft discarded. Your calendar is unchanged.",
        "草稿已丢弃，日历未修改。",
      ),
    );
  const newPlan =
    planning.test(s) &&
    !/^(?:how|where|what|why|show|list|my schedule|如何|怎么|查看|no other plans|无其他安排)/i.test(
      s,
    );
  if (
    !s ||
    (!newPlan && !chat.draft) ||
    /^(how (do|can|to|long|many)|what.s on|what have|show|list|my schedule|where|如何|怎么|查看|今天有哪些)/i.test(
      s,
    )
  )
    return reply(answer(user, d, today, shift(today, 1), name, clock));
  const v =
    newPlan || !chat.draft
      ? asNew(d, area)
      : {
          ...chat.draft,
          routine: { ...chat.draft.routine },
          busy: [...chat.draft.busy],
        };
  const step = missing(v);
  const invalid = () =>
    reply(
      l(
        "I couldn’t use that time. Try a 24-hour range on one day, like 13:00–17:30.",
        "时间无效。请使用同一天的 24 小时制，例如 13:00–17:30。",
      ),
    );
  const dateError = () =>
    reply(
      l(
        "Please choose today or a future date in YYYY-MM-DD format.",
        "请选择今天或未来日期，格式为 YYYY-MM-DD。",
      ),
    );
  const noDue =
    /no deadline|none|nothing due|no due date|无截止|没有截止/i.test(s);
  if (noDue) {
    v.due = "";
    delete v.by;
    s = s.replace(
      /no deadline|no due date|none|nothing due|无截止日期|没有截止日期/i,
      "",
    );
  }
  const due = s.match(
    /(?:\b(?:due|deadline|by|finish by|before)\b|截止)\s*(?:is |on |at |: )?(today|tomorrow|今天|明天|\d{4}-\d\d-\d\d)?\s*(?:at )?(\d{1,2}(?::\d\d)?\s*(?:am|pm)?)?/i,
  );
  if (due && (due[1] || due[2])) {
    v.due = readDay(due[1] ?? "", today) ?? v.day ?? "";
    v.by = due[2] ? time(due[2]) : undefined;
    if (v.by === -1) return invalid();
    s = s.replace(due[0], " ");
  }
  if (
    step === "due" &&
    !due &&
    !noDue &&
    readDay(s, today) &&
    !/instead|change|改为/i.test(s)
  ) {
    v.due = readDay(s, today);
    s = s
      .replace(
        /\d{4}-\d\d-\d\d|today|tomorrow|今天|明天|(?:next )?(?:sun|mon|tues|wednes|thurs|fri|satur)day/i,
        "",
      )
      .trim();
  }
  const day = readDay(s, today);
  if (day) {
    v.day = day;
    s = s.replace(
      /\d{4}-\d\d-\d\d|today|tomorrow|今天|明天|(?:next )?(?:sun|mon|tues|wednes|thurs|fri|satur)day/i,
      " ",
    );
  }
  if (
    (v.day && (!validDay(v.day) || v.day < today)) ||
    (v.due && (!validDay(v.due) || v.due < today))
  )
    return dateError();
  if (v.by !== undefined && !v.due) v.due = v.day ?? "";
  if (
    /no other|defaults?|as usual|usual times|默认|无其他|keep (my )?(settings|preferences)/i.test(
      s,
    )
  ) {
    v.checked = true;
    if (step === "hours") {
      v.from = v.routine.wake;
      v.to = v.routine.sleep;
    }
  }
  if (/clear busy|清除忙碌/i.test(s)) v.busy = [];
  const blocked = new RegExp(
    "(?:busy|class|meeting|appointment|忙|上课|会议)\\s*(?:from |at )?" +
      range.source,
    "i",
  );
  for (let busy = s.match(blocked); busy; busy = s.match(blocked)) {
    const start = time(busy[1]),
      end = time(busy[2]);
    if (start < 0 || end <= start) return invalid();
    v.busy.push({ start, end });
    v.checked = true;
    s = s.replace(busy[0], " ");
  }
  for (const key of ["lunch", "dinner"] as const) {
    const meal = key === "lunch" ? "lunch|午餐" : "dinner|晚餐";
    const match = s.match(
      new RegExp(
        "(?:no |skip |不吃)?(?:" + meal + ")\\s*(?:at )?(" + timePattern + ")?",
        "i",
      ),
    );
    if (!match) continue;
    if (/^(no |skip |不吃)/i.test(match[0])) v.routine[key] = -1;
    else if (match[1]) {
      v.routine[key] = time(match[1]);
      if (v.routine[key] < 0) return invalid();
    } else continue;
    v.checked = true;
    s = s.replace(match[0], " ");
  }
  const gap = s.match(
    /(\d+)\s*[- ]?(?:minutes?|mins?|m)\s*breaks?|(?:breaks?(?: of)?|休息)\s*(\d+)\s*(?:minutes?|mins?|m|分钟)?|no breaks?/i,
  );
  if (gap) {
    v.routine.gap = Number(gap[1] ?? gap[2] ?? 0);
    v.checked = true;
    s = s.replace(gap[0], " ");
  }
  if (!validRoutine(v.routine))
    return reply(
      l(
        "Meals must fit your waking hours in order. Choose a break of 0–60 minutes.",
        "用餐需按顺序且在作息之间，休息可设为 0–60 分钟。",
      ),
    );
  const duration = s.match(
    /(\d+(?:\.\d+)?)\s*(?:hours?|hrs?|h\b|小时)(?:\s*(\d+)\s*(?:min(?:ute)?s?|m\b|分钟))?|(\d+)\s*(?:minutes?|mins?|m\b|分钟)|half an hour/i,
  );
  if (duration) {
    v.minutes = duration[3]
      ? +duration[3]
      : duration[1]
        ? Math.round(+duration[1] * 60) + Number(duration[2] ?? 0)
        : 30;
    s = s.replace(duration[0], " ");
  } else if (step === "minutes" && /^\d+$/.test(s)) v.minutes = +s;
  if (v.minutes !== undefined && (v.minutes < 1 || v.minutes > 720))
    return reply(
      l("Use 1–720 minutes for one day.", "一天可安排 1–720 分钟。"),
    );
  const span = s.match(range);
  if (span) {
    v.from = time(span[1]);
    if (
      !/am|pm/i.test(span[1]) &&
      /pm/i.test(span[2]) &&
      v.from >= 0 &&
      v.from < time(span[2]) - 720
    )
      v.from += 720;
    v.to = time(span[2]);
    if (v.from < 0 || v.to <= v.from) return invalid();
    s = s.replace(span[0], " ");
  } else {
    const daypart = s.match(
      /morning|afternoon|evening|tonight|anytime|any time|上午|下午|晚上|全天/i,
    );
    if (daypart) {
      const r = v.routine;
      [v.from, v.to] = /morning|上午/i.test(s)
        ? [r.wake, 720]
        : /afternoon|下午/i.test(s)
          ? [720, 1080]
          : /evening|tonight|晚上/i.test(s)
            ? [1080, r.sleep]
            : [r.wake, r.sleep];
      s = s.replace(daypart[0], " ");
    }
    const single = s.match(
      new RegExp(
        "(?:\\b(?:at|after|from|starting|start at)\\s+|^|从)(" +
          timePattern +
          ")",
        "i",
      ),
    );
    if (
      single &&
      (single[0].includes(":") || /am|pm|after|from|at /i.test(single[0]))
    ) {
      const n = time(single[1]);
      if (n < 0) return invalid();
      if (step === "due" && !/after|from/i.test(single[0])) {
        v.by = n;
        v.due ||= v.day;
      } else {
        v.from = n;
        v.to = v.routine.sleep;
      }
      s = s.replace(single[0], " ");
    }
  }
  if (/urgent|important|high priority|优先|紧急/i.test(s)) {
    v.high = true;
    s = s.replace(/urgent|important|high priority|优先|紧急/i, "");
  }
  if (/remind|提醒/i.test(s)) {
    v.remind = !/no remind|don't remind|不提醒/i.test(s);
    s = s.replace(/(?:and )?remind me.*|提醒我.*/i, "");
  }
  if (step === "title") {
    const t = subject(s.replace(/\s+/g, " ").trim());
    v.title =
      /^(study session|学习时间|day|today|my day|my schedule|work|a|for me|)$/i.test(
        t,
      )
        ? ""
        : t.slice(0, 120);
    if (/study|learn|revise|review|学习|复习/i.test(v.title)) v.area = 1;
  }
  const changed = JSON.stringify(v) !== JSON.stringify(chat.draft);
  const question = nextQuestion(v, d)[0];
  if (!changed && !newPlan && !suggestions(d, today).includes(user))
    return reply(l("I didn’t catch that. ", "我没理解。") + question, v);
  return reply(question, v);
}

export function outline(v: Draft, d: Data, today: string, minute: number) {
  const l = language(d);
  if (missing(v) !== "ready" || !v.day || !v.minutes) return;
  const day = v.day;
  const end = Math.min(
    v.to!,
    v.routine.sleep,
    v.due === day || !v.due ? (v.by ?? 1440) : 1440,
  );
  const start = Math.max(v.from!, v.routine.wake, day === today ? minute : 0);
  const saved = d.tasks
    .filter((t) => t.day === day && t.start !== null)
    .map((t) => ({ ...t, fixed: true }));
  const busy = v.busy.map((s, i) => ({
    ...task(l("Busy", "忙碌"), day),
    id: "busy-" + i,
    fixed: true,
    start: s.start,
    minutes: s.end - s.start,
  }));
  const count = Math.ceil(v.minutes / (d.energy ? 25 : 50));
  const proposed = Array.from({ length: count }, (_, i) => ({
    ...task(
      v.title + (count > 1 ? " · " + (i + 1) + "/" + count : ""),
      day,
      v.area,
    ),
    id: "preview-" + i,
    minutes: Math.floor(v.minutes! / count) + Number(i < v.minutes! % count),
    high: v.high,
    due: v.due ?? "",
  }));
  const r = { ...v.routine, wake: start, sleep: end };
  const fit = (late: boolean) =>
    plan(
      [...saved, ...busy, ...proposed],
      day,
      start,
      -1,
      false,
      late,
      r,
      proposed.map((t) => t.id),
    );
  const preferLate = learned(d).choice === "late";
  const preferred = fit(preferLate);
  const result = preferLate && preferred.left.length ? fit(false) : preferred;
  const rest = meals(v.routine);
  const occupied = [...saved, ...busy].filter(
    (t) => t.start! < end && t.start! + t.minutes > start,
  );
  const conflict = occupied.find((t) =>
    rest.some((m) => m.start < t.start! + t.minutes && m.end > t.start!),
  );
  const error =
    day < today || (v.due && v.due < day)
      ? l(
          "Choose a future window on or before your deadline.",
          "请选择截止前尚未过去的时段。",
        )
      : conflict
        ? l("A meal overlaps ", "用餐冲突 ") +
          conflict.title +
          l(
            ". Change the meal time, for example “lunch 13:30”.",
            "，请修改用餐时间，例如“午餐 13:30”。",
          )
        : result.left.length
          ? l(
              "That won’t fit around your calendar, meals and breaks. Try a longer window, fewer minutes or another day.",
              "避开已有日程、用餐和休息后时间不足。请延长时段、缩短时长或换一天。",
            )
          : "";
  return { error, occupied, slots: error ? [] : result.changes };
}
export function canUndo(d: Data) {
  const last = d.chat?.last;
  if (!last) return false;
  const ids = new Set(last.tasks.map((t) => t.id));
  return (
    !ids.has(d.timer?.task ?? "") &&
    last.tasks.every(
      (t) =>
        JSON.stringify(d.tasks.find((x) => x.id === t.id)) ===
        JSON.stringify(t),
    ) &&
    JSON.stringify(d.notes.filter((n) => ids.has(n.link ?? ""))) ===
      JSON.stringify(last.notes)
  );
}
