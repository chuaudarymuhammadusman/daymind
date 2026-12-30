import type { Data, Task } from "./domain";

export const prompts = (data: Data, today: string) => {
  const zh = data.lang === "zh";
  const left = data.tasks.some((t) => !t.done && t.day === today);
  return zh
    ? [
        left ? "今天有哪些任务？" : "如何添加任务？",
        data.events.length ? "最近完成了什么？" : "如何重新规划？",
        "如何设置提醒？",
      ]
    : [
        left ? "What’s on today?" : "How do I add tasks?",
        data.events.length ? "What have I finished?" : "How do I reschedule?",
        "How do reminders work?",
      ];
};

const help: [RegExp, string, string][] = [
  [
    /\b(export|backup|back up|download|import)\b|导出|备份|导入/,
    "Profile → Settings → Export my data saves a readable JSON snapshot. There’s no import option.",
    "我的 → 设置 → 导出数据可保存 JSON 快照。目前不支持导入。",
  ],
  [
    /\b(theme|wallpaper|appearance|colou?rs?|language|chinese|dark|motion|animation|fonts?|widgets?|icons?|typography)\b|主题|壁纸|颜色|语言|动画|字体/,
    "Open Profile → Theme Studio for fonts, colors, icons, widgets and wallpaper. Use Settings for language and motion. System follows your device.",
    "在我的 → 主题工作室更改字体、颜色、图标、组件和壁纸。设置中可切换语言和动画。系统模式跟随设备。",
  ],
  [
    /\b(memory|learn\w*|preference\w*)\b|记忆|学习偏好/,
    "Profile → Memory lets you set a preferred time or opt into learning. It takes at least five distinct non-demo completions and 70% agreement to learn a pattern.",
    "在我的 → 记忆设置偏好或开启学习。至少完成五项不同的非示例任务且有七成一致才会形成偏好。",
  ],
  [
    /\b(privacy|private|sync|cloud|offline|data|account|ai|llm|chatgpt|who are you|daymind)\b|隐私|同步|离线|你是谁|人工智能/,
    "I’m DayMind’s local, rule-based guide. I can check this planner and explain its tools. Tasks and history stay on this device unless you export them. There’s no account or cloud sync.",
    "我是 DayMind 的本地规则助手，可以查看计划、介绍功能。任务和历史记录保存在本机，除非你主动导出。没有账号或云同步。",
  ],
  [
    /\b(remind\w*|alarm\w*|notifications?|alert\w*)\b|提醒|闹钟/,
    "Open Reminders, add a reminder and choose a date and time. You can link a task. Check DayMind while it’s open for due alerts. Background delivery isn’t supported.",
    "在提醒中新增提醒并设置日期、时间，也可以关联任务。请打开应用查看到期提醒，不支持后台推送。",
  ],
  [
    /\b(notes?|memo\w*)\b|笔记/,
    "Open Notes → New note. Choose a workspace, optionally link a task and save. On phones, find Notes in Menu.",
    "打开笔记 → 新增笔记。选择工作区，可关联任务后保存。手机上请先打开菜单。",
  ],
  [
    /\b(focus|timer|pomodoro|concentrate)\b|专注|计时/,
    "Open Focus, choose a duration and optionally a task, then tap Start. Completed sessions appear in History and Insights.",
    "打开专注，选择时长和可选任务，然后开始。完成后可在历史和分析中查看。",
  ],
  [
    /\b(calendar|week|month|agenda view)\b|日历|周视图|月视图/,
    "Calendar shows day, week and month views. Pick a date, then tap a task to edit it or use Add task for that day.",
    "日历有日、周、月视图。选择日期后可点按任务编辑，或添加当天任务。",
  ],
  [
    /\b(plan\w*|reschedul\w*|rescue|fix|schedule|conflict\w*|breaks?|lunch|dinner)\b|规划|重新安排|冲突|午餐|晚餐/,
    "Plan my day previews today’s flexible work. Rescue my day includes missed tasks. Check hours, meals and breaks, then approve. Fixed events stay in place.",
    "规划今天会预览今天的灵活任务。重新规划还会包含错过的任务。核对作息、用餐和休息后再确认，固定日程不会移动。",
  ],
  [
    /\b(add|create|capture|new|brain dump)\b|添加|新建|录入/,
    "Tap Add task for a date, minutes, deadline and priority. For several tasks, use Brain dump below, separated by commas. Add ! for priority, then review and save.",
    "点新增任务填写日期、时长、截止日期和优先级。也可以在下方快速记录多项任务，用逗号分隔，感叹号标优先，核对后保存。",
  ],
  [
    /\b(edit|change|delete|remove|move|fixed|appointment|meeting|mark)\b|修改|删除|固定|会议/,
    "Tap a task title to edit its time or delete it. Set Fixed event with a start time for appointments. Tap the check circle to complete a task.",
    "点按任务名称可修改时间或删除。预约需设置开始时间并选择固定日程。点圆圈完成任务。",
  ],
];
const corrections: Record<string, string> = {
  calender: "calendar",
  calandar: "calendar",
  calndr: "calendar",
  taks: "task",
  tsks: "tasks",
  tasls: "tasks",
  shedule: "schedule",
  schedual: "schedule",
  reshedule: "reschedule",
  remider: "reminder",
  remindar: "reminder",
  remminder: "reminder",
  remainder: "reminder",
  foucs: "focus",
  foccus: "focus",
  histroy: "history",
  tody: "today",
  todai: "today",
  tomorow: "tomorrow",
  priorty: "priority",
  planing: "planning",
  expot: "export",
};
export function answer(
  input: string,
  d: Data,
  today: string,
  tomorrow: string,
  name: (t: Task) => string,
  format: (m: number) => string,
) {
  const zh = d.lang === "zh",
    l = (en: string, cn: string) => (zh ? cn : en);
  const q = input
    .trim()
    .toLowerCase()
    .replace(/[a-z]+/g, (w) =>
      Object.hasOwn(corrections, w) ? corrections[w] : w,
    );
  const fallback = l(
    "I can check your tasks and history or explain DayMind. Try “What’s on today?” or “How do I add tasks?”",
    "我可以查看任务和历史或介绍功能。试试问“今天有哪些任务？”或“如何添加任务？”",
  );
  if (!q) return fallback;
  const match =
    help.find(([re]) => re.test(q.replace(/\bdaymind\b/g, ""))) ??
    help.find(([re]) => re.test(q));
  const how =
    /\b(how|where|help|tutorial|can i|do i|explain)\b|如何|怎么|哪里|帮助/.test(
      q,
    );
  if (
    match &&
    ((how && !/how long|how many/.test(q)) ||
      /\b(add|create|delete|edit|fix|rescue|reschedule|plan my day)\b|新增|添加|重新规划/.test(
        q,
      ))
  )
    return match[zh ? 2 : 1];
  if (
    /\b(focus|pomodoro)\b|专注/.test(q) &&
    /minutes|how long|history|today|多久|分钟|今天/.test(q)
  ) {
    const events = d.events.filter(
      (e) =>
        e.kind === "focus" &&
        (!/today|今天/.test(q) ||
          new Date(e.at).toDateString() ===
            new Date(today + "T12:00:00").toDateString()),
    );
    return (
      l("Recorded focus sessions", "已记录专注次数") +
      " · " +
      events.length +
      " · " +
      events.reduce((sum, e) => sum + (e.minutes ?? 0), 0) +
      l(" min", " 分钟")
    );
  }
  if (/\b(how|what)\b.*\b(are you|can you do)\b|你能做什么/.test(q))
    return fallback;
  const target = /tomorrow|明天/.test(q)
    ? tomorrow
    : /today|今天/.test(q)
      ? today
      : "";
  const completed =
    /\b(done|complete[d]?|finished|accomplished)\b|已完成|完成了/.test(q);
  if (
    completed ||
    /\b(history|activity|recent|yesterday)\b|历史|最近|昨天/.test(q)
  ) {
    const yesterday = new Date(today + "T12:00:00");
    yesterday.setDate(yesterday.getDate() - 1);
    const requested = /yesterday|昨天/.test(q)
      ? yesterday.toDateString()
      : target
        ? new Date(target + "T12:00:00").toDateString()
        : "";
    const events = d.events.filter(
      (e) =>
        (!completed || e.kind === "complete") &&
        (!requested || new Date(e.at).toDateString() === requested),
    );
    const kinds = {
      add: "添加",
      edit: "编辑",
      complete: "完成",
      reopen: "重开",
      delete: "删除",
      plan: "规划",
      focus: "专注",
      note: "笔记",
      accept: "接受",
      dismiss: "忽略",
    };
    return events.length
      ? l("Matching actions", "符合的操作") +
          " · " +
          events.length +
          "\n" +
          events
            .slice(0, 5)
            .map(
              (e) =>
                new Date(e.at).toLocaleDateString(zh ? "zh-CN" : "en-US") +
                " · " +
                (zh ? kinds[e.kind] : e.kind) +
                " " +
                e.text,
            )
            .join("\n")
      : l("No matching actions recorded in History.", "历史中没有符合的操作。");
  }
  const late = /overdue|missed|behind|逾期|错过/.test(q),
    priority = /priority|urgent|important|紧急|优先/.test(q),
    due = /deadline|\bdue\b|截止/.test(q);
  const named = d.tasks.filter(
    (t) => name(t).length >= 3 && q.includes(name(t).toLowerCase()),
  );
  if (
    !named.length &&
    !late &&
    !priority &&
    !due &&
    target &&
    !/task|agenda|today.s plan|what.s on|whats on|what do i have|what.*tomorrow|schedule|what.*do|任务|安排|待办/.test(
      q,
    )
  )
    return match?.[zh ? 2 : 1] ?? fallback;
  if (
    named.length ||
    late ||
    priority ||
    due ||
    target ||
    /\b(tasks?|todos?|to-do|next|agenda|left|pending|my schedule)\b|任务|待办|接下来/.test(
      q,
    )
  ) {
    const list = named.length
      ? named
      : d.tasks
          .filter(
            (t) =>
              !t.done &&
              (!target || (due ? t.due : t.day) === target) &&
              (!late || (t.due || t.day) < today) &&
              (!priority || t.high) &&
              (!due || t.due),
          )
          .sort(
            (a, b) =>
              a.day.localeCompare(b.day) ||
              (a.start ?? 1440) - (b.start ?? 1440),
          );
    if (!list.length)
      return l(
        "No matching tasks. What do you need to do today? Include minutes, priorities and deadlines.",
        "没有符合的任务。今天需要做什么？请注明时长、优先级和截止日期。",
      );
    return (
      l("Across all workspaces", "所有工作区") +
      " · " +
      list.length +
      "\n" +
      list
        .slice(0, 6)
        .map(
          (t) =>
            (t.done ? "✓ " : t.high ? "! " : "") +
            name(t) +
            " · " +
            t.day +
            " · " +
            (t.start === null ? l("Unscheduled", "未安排") : format(t.start)) +
            (t.due ? l(" · Due ", " · 截止 ") + t.due : ""),
        )
        .join("\n") +
      (list.length > 6 ? l("\nSee Tasks for more.", "\n更多请查看任务。") : "")
    );
  }
  return match?.[zh ? 2 : 1] || fallback;
}
