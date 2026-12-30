import { ElasticScroll } from "./ElasticScroll";
import { type Appearance, appearanceOf } from "./appearance";
import { MotionEnabled, useReducedMotion, FocusDial } from "./Motion";
import React, { useState, useEffect, useRef } from "react";
import {
  View,
  Text,
  TextInput,
  ScrollView,
  Pressable,
  Modal,
  KeyboardAvoidingView,
  Platform,
  Share,
  Linking,
  BackHandler,
  useColorScheme,
  useWindowDimensions,
  StyleSheet,
  ActivityIndicator,
  AppState,
  type ViewStyle,
} from "react-native";
import {
  SafeAreaProvider,
  SafeAreaView,
  useSafeAreaInsets,
} from "react-native-safe-area-context";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { StatusBar } from "expo-status-bar";
import {
  useFonts,
  Manrope_500Medium,
  Manrope_700Bold,
  Manrope_800ExtraBold,
} from "@expo-google-fonts/manrope";

import {
  House,
  ListChecks,
  CalendarDays,
  Sparkles,
  UserRound,
  Plus,
  ChevronRight,
  ChevronLeft,
  Check,
  X,
  StickyNote,
  Bell,
  Timer,
  History,
  Brain,
  ChartNoAxesColumn,
  Settings2,
  CircleHelp,
  ArrowUpRight,
  Trash2,
  RotateCcw,
  ArrowRight,
  Zap,
  PenLine,
  Download,
  Inbox,
  type LucideIcon,
} from "lucide-react-native";
import {
  type Data,
  type Task,
  type Area,
  type Memo,
  type Entry,
  fresh,
  examples,
  task,
  dateKey,
  dateOf,
  shift,
  validDay,
  parseTime,
  clock,
  nowMinutes,
  id,
  overlaps,
  byTime,
  record,
  syncReminders,
  type approve,
  dump,
  learned,
  suggestion,
} from "./domain";
import { PlanReview } from "./PlanReview";
import { Home } from "./Home";
import { ThemeStudio } from "./ThemeStudio";
import { typography, Arrival, skin, Glass, Surface, Tap } from "./Aurora";
import { Dock, Header, Preferences, Sidebar } from "./Navigation";
import { Timeline } from "./Timeline";
import { Welcome, NameField } from "./Welcome";
import { addTurn, canUndo } from "./conversation";
import { ChatHistory, ChatPlan, Conversation } from "./Chat";
import { Logo, Star } from "./Star";
import { Lens } from "./DockMaterial";
import { ChoiceBar, SelectionTrack } from "./ChoiceBar";
import { colors, lifts } from "./palette";
const key = "daymind.v1";

// Older planners stored a separate day/night override for the wallpaper.
function restorePlanner({
  scene: _legacyScene,
  ...planner
}: Data & Appearance & { scene?: unknown }) {
  return { ...planner, ...appearanceOf(planner) };
}
const row: ViewStyle = { flexDirection: "row", alignItems: "center", gap: 10 };
const grow = { flex: 1 };
const wrap: ViewStyle = { ...row, flexWrap: "wrap", gap: 7 };
const icons = [
  House,
  ListChecks,
  CalendarDays,
  Sparkles,
  UserRound,
  StickyNote,
  Bell,
  Timer,
  History,
  Brain,
  ChartNoAxesColumn,
  Settings2,
  CircleHelp,
];
const titles = [
  ["Home", "首页"],
  ["Tasks", "任务"],
  ["Calendar", "日历"],
  ["Assistant", "助手"],
  ["Profile", "我的"],
  ["Notes", "笔记"],
  ["Reminders", "提醒"],
  ["Focus", "专注"],
  ["History", "历史"],
  ["Memory", "记忆"],
  ["Insights", "分析"],
  ["Settings", "设置"],
  ["About", "关于"],
];
const areas = [
  ["Work", "工作"],
  ["Study", "学习"],
  ["Goals", "目标"],
  ["Daily", "日常"],
];
const badges = {
  add: ["Added", "已添加"],
  edit: ["Edited", "已修改"],
  complete: ["Completed", "已完成"],
  reopen: ["Reopened", "已重开"],
  delete: ["Deleted", "已删除"],
  plan: ["Planned", "已规划"],
  focus: ["Focused", "已专注"],
  note: ["Note", "笔记"],
  accept: ["Accepted", "已接受"],
  dismiss: ["Dismissed", "已忽略"],
};

export default function App() {
  return (
    <SafeAreaProvider>
      <DayMind />
    </SafeAreaProvider>
  );
}
function DayMind() {
  const [fonts, fontError] = useFonts({
    Manrope_500Medium,
    Manrope_700Bold,
    Manrope_800ExtraBold,
  });
  const [d, set] = useState<Data & Appearance>(() => fresh());
  const [undo, remember] = useState<{
    before: Pick<Data, "tasks" | "notes" | "routine">;
    after: ReturnType<typeof approve>;
  }>();
  const [ready, loaded] = useState(false),
    [failure, fail] = useState("");
  const [tab, go] = useState(0),
    [area, filter] = useState(-1),
    [sheet, open] = useState("");

  const [q, search] = useState(""),
    [mode, choose] = useState(0),
    [view, show] = useState(1);
  const [now, tick] = useState(new Date()),
    [selected, select] = useState(dateKey());
  const [edit, update] = useState(task("", dateKey())),
    [time, setTime] = useState(""),
    [mins, setMins] = useState("30");
  const [memo, write] = useState<Memo>({ title: "", id: "", area: 0 }),
    [alarmDate, calendar] = useState(""),
    [alarmTime, alarm] = useState("");
  const [error, warn] = useState(""),
    [input, type] = useState(""),
    [drafts, preview] = useState<Task[]>([]);
  const [duration, length] = useState(25),
    [focus, bind] = useState(""),
    [noteSearch, find] = useState("");
  const [why, explain] = useState(false),
    [eventFilter, eventType] = useState("");
  const scroll = useRef<React.ComponentRef<typeof ScrollView>>(null);
  const reduce = useReducedMotion(),
    motion = !reduce && !d.still;
  const scheme = useColorScheme(),
    dark = d.theme === "system" ? scheme === "dark" : d.theme === "dark",
    p = React.useMemo(() => colors(dark, d.studio), [dark, d.studio]);
  const { width, height } = useWindowDimensions(),
    wide = width >= 740,
    small = width < 380,
    insets = useSafeAreaInsets();
  const zh = d.lang === "zh",
    l = (en: string, cn: string) => (zh ? cn : en),
    word = (a: string[]) => a[zh ? 1 : 0];
  const today = dateKey(now),
    minute = nowMinutes(now),
    pref = learned(d),
    current = d.timer;
  const name = (t: Task) =>
    t.sample === undefined ? t.title : word(examples[t.sample]);
  const date = (day: string, weekday = false) =>
    dateOf(day).toLocaleDateString(zh ? "zh-CN" : "en-US", {
      weekday: weekday ? "long" : undefined,
      month: "short",
      day: "numeric",
    });
  const active = d.tasks
    .filter((t) => area < 0 || area === t.area)
    .sort(byTime);
  const agenda = active.filter((t) => t.day === today);
  const overdue = active.filter((t) => !t.done && (t.due || t.day) < today);
  const reminders = d.notes
    .filter((n) => n.alarm)
    .sort((a, b) => a.alarm! - b.alarm!);
  const alerts = reminders.filter((n) => n.alarm! <= now.getTime());
  const gap = suggestion(d, today, minute, area);
  const remaining = current
    ? current.end
      ? Math.max(0, Math.ceil((current.end - now.getTime()) / 1000))
      : current.remaining
    : duration * 60;
  const chosen = (area < 0 ? 0 : area) as Area;
  const close = () => {
    open("");
    warn("");
  };
  const positions = useRef<Record<number, number>>({});
  const previous = useRef(tab);
  function navigate(n: number) {
    close();
    if (n === tab) {
      scroll.current?.scrollTo({ y: 0, animated: motion });
      return;
    }
    go(n);
  }
  React.useLayoutEffect(() => {
    if (previous.current === tab) return;
    previous.current = tab;
    scroll.current?.scrollTo({
      y: tab === 3 ? 0 : positions.current[tab] || 0,
      animated: false,
    });
  }, [tab]);
  const navigation = { tab, go: navigate, icons, labels: titles.map(word) };
  const prefs = { data: d, change };
  const sidebar = { ...navigation, ...prefs, options: () => open("quick") };
  useEffect(() => {
    AsyncStorage.getItem(key)
      .then((s) => {
        if (s) {
          const parsed = JSON.parse(s);
          if (
            parsed?.v !== 1 ||
            ![parsed.tasks, parsed.notes, parsed.events].every(Array.isArray)
          )
            throw Error();
          set(restorePlanner(parsed));
        }
        loaded(true);
      })
      .catch(() => fail("read"));
  }, []);
  const queue = useRef(Promise.resolve());
  useEffect(() => {
    if (ready) {
      queue.current = queue.current
        .then(() => AsyncStorage.setItem(key, JSON.stringify(d)))
        .then(() => fail(""))
        .catch(() => fail("write"));
    }
  }, [d, ready]);
  useEffect(() => {
    const timer = setInterval(
      () => tick(new Date()),
      current?.end ? 1000 : 15000,
    );
    const listener = AppState.addEventListener("change", () =>
      tick(new Date()),
    );
    return () => {
      clearInterval(timer);
      listener.remove();
    };
  }, [current?.end]);
  useEffect(() => {
    if (current?.end && remaining === 0) {
      set((old) => {
        if (old.timer !== current) return old;
        const t = old.tasks.find((x) => x.id === current.task);
        return record(
          { ...old, timer: undefined },
          {
            kind: "focus",
            text: t?.title || "",
            minutes: current.length,
            task: t?.id,
            sample: t?.sample,
            area: t?.area,
          },
        );
      });
      if (!sheet) open("finished");
    }
  }, [remaining, current]);
  useEffect(() => {
    const back = () => {
      if (sheet) {
        close();
        return true;
      }
      if (tab) {
        navigate(0);
        return true;
      }
      return false;
    };
    const b = BackHandler.addEventListener("hardwareBackPress", back);
    const esc = (e: KeyboardEvent) => {
      if (e.key === "Escape") back();
    };
    if (Platform.OS === "web") document.addEventListener("keydown", esc);
    return () => {
      b.remove();
      if (Platform.OS === "web") document.removeEventListener("keydown", esc);
    };
  }, [tab, sheet]);
  function change(part: Partial<Data & Appearance>) {
    set((old) => ({ ...old, ...part }));
  }
  function log(ev: Omit<Entry, "at">, part: Partial<Data> = {}) {
    set((old) => record({ ...old, ...part }, ev));
  }
  function act(t: Task, kind: Entry["kind"], part: Partial<Data> = {}) {
    log(
      {
        kind,
        task: t.id,
        area: t.area,
        text: t.title,
        sample: t.sample,
        unlearn: !d.memory,
      },
      part,
    );
  }
  function toggle(t: Task) {
    act(t, t.done ? "reopen" : "complete", {
      notes: syncReminders(d.notes, { ...t, done: !t.done }),
      tasks: d.tasks.map((x) => (x.id === t.id ? { ...t, done: !t.done } : x)),
    });
  }
  function editor(t = task("", tab === 2 ? selected : today, chosen)) {
    update({ ...t, title: name(t) });
    setTime(t.start === null ? "" : clock(t.start));
    setMins(String(t.minutes));
    warn("");
    open("task");
  }
  const exists = d.tasks.some((t) => t.id === edit.id);
  function save(confirmed = false) {
    const start = time ? parseTime(time) : null;
    if (
      !edit.title.trim() ||
      !validDay(edit.day) ||
      (edit.due && !validDay(edit.due)) ||
      !/^\d{1,3}$/.test(mins) ||
      +mins < 1 ||
      +mins > 720
    )
      return warn(
        l(
          "Enter a title, valid dates and 1–720 minutes.",
          "请输入标题、有效日期和1至720分钟。",
        ),
      );
    if (
      (edit.fixed && start === null) ||
      (start !== null && (start < 0 || start + +mins > 1440))
    )
      return warn(
        l(
          "Check the time (HH:MM). Fixed events need a time.",
          "请检查时间。固定日程需要时间。",
        ),
      );
    const t = {
      ...edit,
      title: edit.title.trim(),
      start,
      minutes: +mins,
      sample:
        edit.sample !== undefined && edit.title === name(edit)
          ? edit.sample
          : undefined,
      steps: edit.steps.filter((s) => s.trim()),
    };
    if (overlaps(t, d.tasks))
      return warn(
        l(
          "This overlaps another block. Choose a different time.",
          "时间冲突，请修改。",
        ),
      );
    const previousTask = d.tasks.find((x) => x.id === t.id);
    if (
      !confirmed &&
      previousTask?.fixed &&
      (!t.fixed ||
        previousTask.day !== t.day ||
        previousTask.start !== start ||
        previousTask.minutes !== t.minutes)
    )
      return open("confirmMove");
    act(t, exists ? "edit" : "add", {
      tasks: [...d.tasks.filter((x) => x.id !== t.id), t],
      notes: syncReminders(d.notes, t),
    });
    if (area >= 0) filter(t.area);
    select(t.day);
    choose(0);
    search("");
    close();
  }
  function newNote(
    n: Memo = { id: id(), title: "", area: chosen },
    notify = false,
  ) {
    write(n);
    const a = new Date(n.alarm || Date.now() + 3600000);
    calendar(dateKey(a));
    alarm(clock(nowMinutes(a)));
    warn("");
    open(notify ? "alarm" : "note");
  }
  function saveNote() {
    const ping =
      sheet === "alarm"
        ? new Date(alarmDate + "T" + alarmTime + ":00").getTime()
        : undefined;
    if (
      !memo.title.trim() ||
      (sheet === "alarm" &&
        (!validDay(alarmDate) || parseTime(alarmTime) < 0 || !ping))
    )
      return warn(
        l("Check the title, date and time.", "检查标题、日期和时间。"),
      );
    log(
      { kind: "note", text: memo.title, area: memo.area, task: memo.link },
      {
        notes: [
          { ...memo, alarm: ping, planned: undefined },
          ...d.notes.filter((n) => n.id !== memo.id),
        ],
      },
    );
    find("");
    close();
  }
  function beginFocus(t?: Task) {
    if (!current) {
      bind(t?.id || "");
      if (t) length(Math.min(90, t.minutes));
    }
    navigate(7);
  }
  function reset(demo: boolean) {
    positions.current = {};
    remember(undefined);
    eventType("");
    length(25);
    set({
      ...fresh(demo),
      profileName: d.profileName,
      studio: d.studio,
      ...appearanceOf(d),
      still: d.still,
      lang: d.lang,
      theme: d.theme,
    });
    filter(-1);
    search("");
    choose(0);
    find("");
    bind("");
    type("");

    select(today);
    loaded(true);
    fail("");
    navigate(0);
  }
  const textStyle = (size = 15, color = p.text, bold = 0) => ({
    ...typography(fonts, d.studio, size, bold),
    color,
    letterSpacing: size >= 23 ? -0.8 : 0,
  });
  const txt = (s: React.ReactNode, size = 15, c = p.text, b = 0) => (
    <Text style={textStyle(size, c, b)}>{s}</Text>
  );
  const sub = (s: React.ReactNode) => txt(s, 13, p.sub);
  const card: ViewStyle = { padding: d.studio?.spacing ?? 16, gap: 12 };
  const touch = (
    label: string,
    fn: () => void,
    content: React.ReactNode,
    style: ViewStyle = {},
    key?: string,
    selected?: boolean,
  ) => (
    <Tap key={key} label={label} action={fn} selected={selected} style={style}>
      {content}
    </Tap>
  );
  const icon = (
    I: LucideIcon,
    s: string,
    fn: () => void,
    c = p.text,
    style: ViewStyle = {},
  ) => touch(s, fn, <I color={c} size={22} strokeWidth={1.9} />, style);
  const button = (s: string, fn: () => void, I?: LucideIcon, soft = false) =>
    touch(
      s,
      fn,
      <>
        {!soft && <Lens />}
        {I && (
          <View>
            <I size={18} color={soft ? p.selectedText : p.buttonText} />
          </View>
        )}
        <Text
          style={{
            ...textStyle(14, soft ? p.selectedText : p.buttonText, 2),
            flexShrink: 1,
            textAlign: "center",
          }}
        >
          {s}
        </Text>
      </>,
      {
        ...row,
        paddingHorizontal: 16,
        minHeight: 49,
        borderRadius: 25,
        boxShadow: lifts(p).tile,
        backgroundColor: soft ? p.selected : p.button,
      },
    );
  const chip = (s: string, on: boolean, fn: () => void, c = p.accent) =>
    touch(
      s,
      fn,
      <Text
        style={{
          ...textStyle(
            13,
            on ? (c === p.accent ? p.selectedText : c) : p.sub,
            on ? 2 : 1,
          ),
          textAlign: "center",
          flexShrink: 1,
        }}
      >
        {s}
      </Text>,
      {
        minHeight: 44,
        maxWidth: "100%",
        paddingHorizontal: 12,
        borderRadius: 22,
        boxShadow: on ? lifts(p).tile : undefined,
        backgroundColor: on ? (c === p.accent ? p.selected : p.raised) : p.card,
        borderColor: on ? c + "66" : p.line,
        borderWidth: 1,
      },
      s,
      on,
    );
  const section = (s: string, link?: string, fn?: () => void) => (
    <View style={{ ...row, justifyContent: "space-between" }}>
      {txt(s, 19, p.text, 2)}
      {link && fn && touch(link, fn, txt(link, 13, p.accent, 1))}
    </View>
  );
  const field = (
    label: string,
    v: string,
    fn: (s: string) => void,
    placeholder = "",
    multi = false,
  ) => (
    <View style={{ gap: 6 }}>
      {label && txt(label, 13, p.sub, 1)}
      <TextInput
        accessibilityLabel={label || placeholder}
        value={v}
        onChangeText={fn}
        multiline={multi}
        placeholder={placeholder}
        placeholderTextColor={p.sub}
        style={[
          textStyle(16),
          {
            paddingHorizontal: 14,
            paddingVertical: 12,
            borderRadius: 14,
            backgroundColor: p.recessed,
            borderWidth: 1,
            borderColor: p.line,
            minHeight: multi ? 108 : 48,
            textAlignVertical: multi ? "top" : "center",
          },
        ]}
      />
    </View>
  );
  const link = (I: LucideIcon, label: string, fn: () => void, info = "") =>
    touch(
      label,
      fn,
      <>
        <View
          style={{
            width: 36,
            height: 36,
            alignItems: "center",
            justifyContent: "center",
            borderRadius: 13,
            backgroundColor: p.selected,
            boxShadow: lifts(p).tile,
          }}
        >
          <I size={19} color={p.selectedText} />
        </View>
        <View style={grow}>
          {txt(label, 15, p.text, 1)}
          {!!info && sub(info)}
        </View>
        <ChevronRight size={17} color={p.sub} />
      </>,
      { ...row, gap: 12, minHeight: 52, borderRadius: 12 },
      label,
    );
  const workspace = (v: number, fn: (a: Area) => void) => (
    <View style={wrap}>
      {areas.map((a, i) =>
        chip(word(a), v === i, () => fn(i as Area), p.areas[i]),
      )}
    </View>
  );
  const empty = (s: string) => (
    <Surface style={{ ...card, alignItems: "center", paddingVertical: 24 }}>
      <Inbox color={p.sub} size={24} />
      {sub(s)}
    </Surface>
  );
  const timeline = (tasks: Task[]) =>
    tasks.length ? (
      <Timeline
        tasks={tasks}
        today={today}
        minute={minute}
        workspaces={areas.map(word)}
        name={name}
        toggle={toggle}
        edit={editor}
      />
    ) : (
      empty(l("No tasks here yet", "暂无任务"))
    );
  function home() {
    return (
      <>
        {d.profileName === undefined && (
          <NameField save={(profileName) => change({ profileName })} />
        )}
        <Home
          data={d}
          area={area}
          filter={filter}
          workspaces={areas.map(word)}
          agenda={agenda}
          today={today}
          minute={minute}
          date={date(today, true)}
          overdue={overdue.length}
          gap={gap}
          name={name}
          toggle={toggle}
          edit={editor}
          manage={() => open("demo")}
          plan={() => open("plan")}
          all={() => {
            search("");
            choose(0);
            navigate(1);
          }}
          late={() => {
            search("");
            choose(3);
            navigate(1);
          }}
          note={() => newNote()}
          focus={(t) => {
            if (t) act(t, "accept");
            beginFocus(t);
          }}
          dismiss={(t) => act(t, "dismiss")}
          calendar={() => {
            select(today);
            navigate(2);
          }}
          assistant={() => navigate(3)}
        />
      </>
    );
  }
  function smart() {
    return (
      <Surface style={card}>
        <View style={row}>
          <Zap size={18} color={p.mint} />
          {txt(l("Smart gap", "利用空闲时间"), 16, p.text, 2)}
        </View>
        {gap.t ? (
          <>
            {txt(name(gap.t), 17, p.text, 1)}
            {sub(
              gap.t.minutes +
                l(" min · ", " 分钟 · ") +
                gap.free +
                l(" min free", " 分钟空闲"),
            )}
            {why &&
              sub(
                l(
                  "Fits before the next block. Earlier deadlines and high priority come first.",
                  "适合下个时段之前的空闲时间。截止日期早和高优先级任务优先。",
                ),
              )}
            <View style={wrap}>
              {chip(l("Focus", "专注"), true, () => {
                act(gap.t!, "accept");
                beginFocus(gap.t);
              })}
              {chip(l("Why?", "为什么？"), why, () => explain(!why))}
              {chip(l("Dismiss", "忽略"), false, () => act(gap.t!, "dismiss"))}
            </View>
          </>
        ) : (
          sub(
            l("No open task fits the current gap.", "当前空档没有合适的任务。"),
          )
        )}
      </Surface>
    );
  }
  function tasks() {
    const rows = active.filter(
      (t) =>
        name(t).toLowerCase().includes(q.trim().toLowerCase()) &&
        [
          true,
          !t.done && t.high,
          !t.done && t.start === null,
          overdue.includes(t),
          t.done,
        ][mode],
    );
    const groups = new Map<string, Task[]>();
    const completed = new Map<string, Task[]>();
    for (const t of rows) {
      const list = t.done ? completed : groups;
      if (!list.has(t.day)) list.set(t.day, []);
      list.get(t.day)!.push(t);
    }
    return (
      <>
        {field("", q, search, l("Search tasks", "搜索任务"))}
        <ChoiceBar
          labels={[
            l("All", "全部"),
            l("Priority", "优先"),
            l("Inbox", "收件箱"),
            l("Overdue", "逾期"),
            l("Done", "完成"),
          ]}
          selected={mode}
          choose={choose}
        />
        {!rows.length && timeline([])}
        {Array.from(groups.keys())
          .sort()
          .map((key) => {
            const group = groups.get(key)!;
            return (
              <View key={key} style={{ gap: 9 }}>
                <View style={{ ...row, justifyContent: "space-between" }}>
                  {txt(
                    key === today
                      ? l("Today", "今天")
                      : key === shift(today, 1)
                        ? l("Tomorrow", "明天")
                        : date(key, true),
                    18,
                    p.text,
                    2,
                  )}
                  {(key === today || key === shift(today, 1)) && sub(date(key))}
                </View>
                {timeline(group)}
              </View>
            );
          })}
        {completed.size > 0 && (
          <View style={{ gap: 10 }}>
            {section(l("Completed", "已完成"))}
            {Array.from(completed.keys())
              .sort()
              .reverse()
              .map((day) => (
                <View key={day} style={{ gap: 8 }}>
                  {sub(date(day, true))}
                  {timeline(completed.get(day)!)}
                </View>
              ))}
          </View>
        )}
      </>
    );
  }
  function dates() {
    const first = selected.slice(0, 8) + "01",
      start =
        view === 2
          ? shift(first, -dateOf(first).getDay())
          : shift(selected, -dateOf(selected).getDay());
    const step = (n: number) => {
      if (view !== 2) select(shift(selected, (view ? 7 : 1) * n));
      else {
        const dt = dateOf(first);
        dt.setMonth(dt.getMonth() + n);
        select(dateKey(dt));
      }
    };
    return (
      <>
        {canUndo(d) &&
          chip(l("Undo last plan", "撤销上次计划"), false, undoChat)}
        {undo &&
          undo.after.tasks === d.tasks &&
          undo.after.notes === d.notes &&
          chip(l("Undo schedule", "撤销计划"), false, () => {
            log(
              { kind: "plan", text: l("Schedule undone", "已撤销计划") },
              undo.before,
            );
            remember(undefined);
          })}
        <View style={{ ...row, gap: 7 }}>
          <ChoiceBar
            labels={[l("Day", "日"), l("Week", "周"), l("Month", "月")]}
            selected={view}
            choose={show}
          />
          {chip(l("Today", "今天"), selected === today, () => select(today))}
        </View>
        <Surface style={card}>
          <View style={{ ...row, justifyContent: "space-between" }}>
            {icon(ChevronLeft, l("Previous", "上一个"), () => step(-1))}
            {txt(
              dateOf(selected).toLocaleDateString(zh ? "zh-CN" : "en-US", {
                month: "long",
                year: "numeric",
                day: view === 0 ? "numeric" : undefined,
              }),
              16,
              p.text,
              2,
            )}
            {icon(ChevronRight, l("Next", "下一个"), () => step(1))}
          </View>
          {view > 0 && (
            <View>
              {Array.from({ length: view === 2 ? 6 : 1 }, (_, week) => {
                const days = Array.from({ length: 7 }, (_, j) =>
                  shift(start, week * 7 + j),
                );
                return (
                  <SelectionTrack
                    key={week}
                    count={7}
                    radius={13}
                    active={days.indexOf(selected)}
                  >
                    {days.map((day, i) => {
                      const firstWeek = week === 0,
                        on = day === selected,
                        has = active.some((t) => t.day === day);
                      return touch(
                        day,
                        () => select(day),
                        <>
                          {firstWeek &&
                            txt(
                              (zh ? "日一二三四五六" : "SMTWTFS")[i],
                              11,
                              on ? p.selectedText : p.sub,
                              1,
                            )}
                          {txt(
                            +day.slice(8),
                            14,
                            on
                              ? p.selectedText
                              : day === today
                                ? p.accent
                                : p.text,
                            1,
                          )}
                          <View
                            style={{
                              height: 4,
                              width: 4,
                              borderRadius: 4,
                              backgroundColor: has
                                ? on
                                  ? p.selectedText
                                  : p.mint
                                : "transparent",
                            }}
                          />
                        </>,
                        {
                          width: "14.2857%",
                          minWidth: 0,
                          gap: 3,
                          borderRadius: 13,
                          minHeight: firstWeek ? 60 : 44,
                          opacity:
                            view === 2 &&
                            day.slice(0, 7) !== first.slice(0, 7) &&
                            !on
                              ? 0.84
                              : 1,
                        },
                        day,
                        on,
                      );
                    })}
                  </SelectionTrack>
                );
              })}
            </View>
          )}
        </Surface>
        {section(date(selected, true), l("Add block", "添加日程"), () =>
          editor(),
        )}
        {timeline(active.filter((t) => t.day === selected))}
      </>
    );
  }
  function undoChat() {
    if (!canUndo(d)) return;
    const last = d.chat!.last!;
    const ids = new Set(last.tasks.map((t) => t.id));
    const text = l(
      "Plan undone. The draft is ready to edit.",
      "已撤销计划，可再次编辑草稿。",
    );
    log(
      { kind: "plan", text },
      {
        tasks: d.tasks.filter((t) => !ids.has(t.id)),
        notes: d.notes.filter((n) => !ids.has(n.link ?? "")),
        chat: addTurn(
          { ...d.chat!, last: undefined, draft: d.chat?.draft ?? last.draft },
          "",
          text,
        ),
      },
    );
    navigate(3);
  }
  function assistant() {
    return (
      <>
        <Welcome name={d.profileName} still={d.starStill} />
        <Conversation
          data={d}
          today={today}
          area={chosen}
          name={name}
          open={open}
          change={(chat) => change({ chat })}
          chip={chip}
          undo={undoChat}
        />
        {!d.tasks.some((t) => !t.done && t.day <= today) && (
          <>
            {txt(
              l("What do you need to do today?", "今天需要做什么？"),
              19,
              p.text,
              2,
            )}
            {sub(
              l(
                "Include minutes and priorities below. Use Add task for deadlines and fixed appointments.",
                "请在下方注明时长与优先级。用新增任务设置截止日期或固定预约。",
              ),
            )}
            {button(l("Add details", "添加详情"), () => editor(), Plus, true)}
          </>
        )}
        <Surface style={card}>
          {field(
            l("Brain dump", "快速记录"),
            input,
            type,
            l(
              "Read 20 min, prepare slides tomorrow 1h!",
              "阅读20分钟，明天准备幻灯片1小时！",
            ),
            true,
          )}
          {sub(
            l(
              "Separate tasks with commas or new lines. Use ! for priority.",
              "用逗号或换行分隔任务。用 ! 标记优先。",
            ),
          )}
          {button(
            l("Review tasks", "查看任务"),
            () => {
              const a = dump(input, today, chosen);
              if (!a.length) {
                warn(l("Enter a task first.", "请先输入任务。"));
                return;
              }
              warn("");
              preview(a);
              open("draft");
            },
            ArrowRight,
          )}
          {!sheet && !!error && txt(error, 14, p.warn)}
        </Surface>
        <Surface style={card}>
          {link(
            Sparkles,
            l("Plan my day", "规划今天"),
            () => open("plan"),
            l("Fit tasks around fixed events", "围绕固定日程安排任务"),
          )}
          {link(
            RotateCcw,
            l("Rescue my day", "重新规划"),
            () => open("rescue"),
            l("Fix my day · Include missed tasks", "重新安排未完成的任务"),
          )}
          {link(
            Zap,
            l("Low energy", "低精力模式"),
            () => change({ energy: !d.energy }),
            d.energy
              ? l("On · Suggest 25 minutes or less", "开启 · 仅推荐25分钟以内")
              : l("Off · Tap for shorter suggestions", "关闭 · 点击推荐短任务"),
          )}
          {link(Brain, word(titles[9]), () => navigate(9))}
        </Surface>
        {smart()}
      </>
    );
  }
  function schedule() {
    return (
      <PlanReview
        key={sheet + today}
        data={d}
        today={today}
        minute={minute}
        area={area}
        rescue={sheet === "rescue"}
        name={name}
        field={field}
        chip={chip}
        button={button}
        add={(fixed) => editor({ ...task("", today, chosen), fixed })}
        apply={(part) => {
          remember({
            before: { tasks: d.tasks, notes: d.notes, routine: d.routine },
            after: part,
          });
          log({ kind: "plan", text: date(today) }, part);
          filter(-1);
          select(today);
          navigate(2);
        }}
      />
    );
  }
  function notes() {
    const ping = tab === 6,
      all = (ping ? reminders : d.notes.filter((n) => !n.alarm)).filter(
        (n) =>
          (area < 0 || n.area === area) &&
          n.title.toLowerCase().includes(noteSearch.toLowerCase()),
      );
    return (
      <>
        {ping &&
          sub(
            l(
              "In-app reminders appear while DayMind is open.",
              "应用打开时将显示提醒。",
            ),
          )}
        {field("", noteSearch, find, l("Search", "搜索"))}
        {button(
          ping ? l("New reminder", "新增提醒") : l("New note", "新增笔记"),
          () => newNote(undefined, ping),
          Plus,
        )}
        {!all.length && empty(l("Nothing here yet", "这里还没有内容"))}
        {all.map((n) => {
          const t = d.tasks.find((t) => t.id === n.link);
          return (
            <Surface key={n.id} style={card}>
              {link(
                ping ? Bell : StickyNote,
                n.title,
                () => newNote(n, ping),
                word(areas[n.area]) +
                  (n.alarm
                    ? " · " +
                      new Date(n.alarm).toLocaleString(zh ? "zh-CN" : "en-US")
                    : ""),
              )}
              {t && link(ListChecks, name(t), () => editor(t))}
              {ping && (
                <View style={wrap}>
                  {chip(l("Snooze 10 min", "10分钟后提醒"), false, () =>
                    change({
                      notes: d.notes.map((x) =>
                        x.id === n.id
                          ? {
                              ...x,
                              planned: undefined,
                              alarm: Date.now() + 600000,
                            }
                          : x,
                      ),
                    }),
                  )}
                  {chip(l("Dismiss", "关闭"), false, () =>
                    change({ notes: d.notes.filter((x) => x.id !== n.id) }),
                  )}
                </View>
              )}
            </Surface>
          );
        })}
      </>
    );
  }
  function focusPage() {
    const lengths = [1, 15, 25, 50];
    const target = d.tasks.find(
      (t) => t.id === (current ? current.task : focus),
    );
    return (
      <>
        <Surface style={{ ...card, alignItems: "center", paddingVertical: 26 }}>
          <FocusDial
            value={remaining / ((current?.length || duration) * 60)}
            color={p.mint}
            base={p.line}
          >
            <Star size={126} still={d.starStill} />
          </FocusDial>
          {txt(
            target ? name(target) : l("Open focus", "自由专注"),
            18,
            p.accent,
            1,
          )}
          {txt(
            String(Math.floor(remaining / 60)).padStart(2, "0") +
              ":" +
              String(remaining % 60).padStart(2, "0"),
            56,
            p.text,
            2,
          )}
          {!current && (
            <View style={{ alignSelf: "stretch" }}>
              <ChoiceBar
                labels={lengths.map((n) => n + l(" min", "分钟"))}
                selected={lengths.indexOf(duration)}
                choose={(i) => length(lengths[i])}
              />
            </View>
          )}
          <View style={row}>
            {button(
              !current
                ? l("Start", "开始")
                : current.end
                  ? l("Pause", "暂停")
                  : l("Resume", "继续"),
              () => {
                tick(new Date());
                change({
                  timer: {
                    task: target?.id,
                    length: current?.length || duration,
                    remaining,
                    end: current?.end ? 0 : Date.now() + remaining * 1000,
                  },
                });
              },
            )}
            {current &&
              button(
                l("Reset", "重置"),
                () => change({ timer: undefined }),
                RotateCcw,
                true,
              )}
          </View>
        </Surface>
        {!current && (
          <View style={wrap}>
            {chip(l("Free", "自由"), !focus, () => bind(""))}
            {active
              .filter((t) => !t.done)
              .map((t) => chip(name(t), t.id === focus, () => bind(t.id)))}
          </View>
        )}
      </>
    );
  }
  function memory() {
    const periods = ["", "early", "late"] as const;
    return (
      <>
        <Surface style={card}>
          {link(
            Brain,
            l("Learn from completions", "从已完成的任务学习"),
            () => change({ memory: !d.memory }),
            d.memory
              ? l("Enabled · Tap to disable", "已启用 · 点击停用")
              : l("Disabled · Tap to enable", "已停用 · 点击启用"),
          )}
          {sub(
            l(
              "Only activity on this device is used. Example tasks never count. At least 5 completions and 70% agreement are needed.",
              "仅使用本设备的记录，排除示例任务。至少需要5条记录，且一致率达到70%。",
            ),
          )}
          {d.memory &&
            txt(
              pref.inferred
                ? l("Recent pattern · ", "最近规律 · ") +
                    (pref.inferred === "late"
                      ? l("After 2 pm ", "下午两点后 ")
                      : l("Before 2 pm ", "下午两点前 ")) +
                    Math.max(pref.late, pref.n - pref.late) +
                    " / " +
                    pref.n
                : l("Still learning · ", "学习中 · ") + pref.n + "/5",
              15,
              p.mint,
              1,
            )}
          {button(
            l("Clear learning & disable", "清除学习记录并停用"),
            () =>
              change({
                memory: false,
                events: d.events.map((e) =>
                  e.kind === "complete" ? { ...e, unlearn: true } : e,
                ),
              }),
            Trash2,
            true,
          )}
        </Surface>
        <Surface style={card}>
          {txt(l("My preferred hours", "偏好时段"), 17, p.text, 2)}
          {sub(
            l(
              "Your choice overrides learned patterns.",
              "手动设置优先于学习结果。",
            ),
          )}
          <ChoiceBar
            labels={[
              l("Auto", "自动"),
              l("Morning", "早晨"),
              l("After 2 pm", "下午两点后"),
            ]}
            selected={periods.indexOf(d.prefer)}
            choose={(i) => change({ prefer: periods[i] })}
          />
        </Surface>
      </>
    );
  }
  function insights() {
    const days = Array.from({ length: 7 }, (_, i) => shift(today, i - 6));
    const events = d.events.filter(
      (e) =>
        days.includes(dateKey(new Date(e.at))) && (area < 0 || e.area === area),
    );
    const counts = days.map(
      (day) =>
        events.filter(
          (e) => dateKey(new Date(e.at)) === day && e.kind === "complete",
        ).length,
    );
    return (
      <>
        <Surface style={card}>
          {txt(l("Last 7 days", "过去7天"), 17, p.text, 2)}
          {txt(
            events.reduce((sum, e) => sum + (e.minutes || 0), 0) +
              l(" min of focus", " 专注分钟"),
            22,
            p.mint,
            2,
          )}
          {sub(l("Tasks completed per day", "每天完成的任务数"))}
          <View style={{ ...row, alignItems: "flex-end" }}>
            {counts.map((n, i) => (
              <View key={i} style={{ ...grow, alignItems: "center", gap: 6 }}>
                {sub(n)}
                <View
                  style={{
                    height: 4 + (n / Math.max(1, ...counts)) * 100,
                    width: "90%",
                    borderRadius: 7,
                    backgroundColor: i === 6 ? p.mint : p.accent,
                  }}
                />
                {sub(+days[i].slice(-2))}
              </View>
            ))}
          </View>
        </Surface>
        <Surface style={card}>
          {areas.map((a, i) => (
            <View key={i} style={row}>
              <View style={grow}>{txt(word(a), 15, p.areas[i], 1)}</View>
              {sub(
                d.tasks.filter((t) => t.done && t.area === i).length +
                  " / " +
                  d.tasks.filter((t) => t.area === i).length,
              )}
            </View>
          ))}
        </Surface>
        {smart()}
      </>
    );
  }
  async function download() {
    try {
      const json = JSON.stringify(d, null, 2);
      if (Platform.OS === "web") {
        const a = document.createElement("a");
        a.href = URL.createObjectURL(
          new Blob([json], { type: "application/json" }),
        );
        a.download = "DayMind-" + today + ".json";
        a.click();
        setTimeout(() => URL.revokeObjectURL(a.href), 1000);
      } else await Share.share({ message: json });
    } catch {
      open("exportError");
    }
  }
  function settings() {
    return (
      <>
        <Surface style={card}>
          {link(Settings2, l("Theme Studio", "主题工作室"), () =>
            open("studio"),
          )}
          <Preferences {...prefs} />
          {reduce &&
            sub(
              l(
                "Reduced motion is enabled on your device.",
                "设备已开启减弱动态效果。",
              ),
            )}
          {sub(
            l("Device time zone · ", "本地时区 · ") +
              Intl.DateTimeFormat().resolvedOptions().timeZone,
          )}
        </Surface>
        <Surface style={card}>
          {link(Brain, word(titles[9]), () => navigate(9))}
          {link(Download, l("Export my data", "导出数据"), download)}
          {link(RotateCcw, l("Manage local data", "管理本地数据"), () =>
            open("demo"),
          )}
        </Surface>
      </>
    );
  }
  function profile() {
    return (
      <>
        <Surface style={{ ...card, ...row }}>
          <Logo size={74} />
          <View style={grow}>
            {txt(
              d.demo
                ? l("Guest demo", "访客演示")
                : l("Local profile", "本地用户"),
              19,
              p.text,
              2,
            )}
            {sub(l("Saved on this device", "保存在本设备上"))}
          </View>
        </Surface>
        <Surface style={card}>
          <NameField
            value={d.profileName}
            save={(profileName) => change({ profileName })}
          />
        </Surface>
        <Surface style={card}>
          {link(Settings2, l("Theme Studio", "主题工作室"), () =>
            open("studio"),
          )}
          {[11, 9, 10, 8, 12].map((n) =>
            link(icons[n], word(titles[n]), () => navigate(n)),
          )}
        </Surface>
        {button(
          d.demo
            ? l("Start with a clean planner", "开始使用空白计划")
            : l("Manage data", "管理数据"),
          () => open("demo"),
          RotateCcw,
          true,
        )}
      </>
    );
  }
  function historyPage() {
    const events = d.events.filter(
      (e) => !eventFilter || eventFilter === e.kind,
    );
    return (
      <>
        <View style={wrap}>
          {chip(l("All", "全部"), !eventFilter, () => eventType(""))}
          {Array.from(new Set(d.events.map((e) => e.kind))).map((k) =>
            chip(word(badges[k]), k === eventFilter, () => eventType(k)),
          )}
        </View>
        {events.length === 0 &&
          empty(l("Complete a task to see activity", "完成任务后显示记录"))}
        {events.map((e, i) => {
          const t = d.tasks.find((t) => t.id === e.task);
          const label =
            word(badges[e.kind]) +
            " · " +
            (e.sample !== undefined
              ? word(examples[e.sample])
              : e.text || e.minutes + l(" min", "分钟"));
          const time = new Date(e.at).toLocaleString(zh ? "zh-CN" : "en-US");
          return (
            <Surface key={i} style={card}>
              {t ? (
                link(History, label, () => editor(t), time)
              ) : (
                <>
                  {txt(label)}
                  {sub(time)}
                </>
              )}
            </Surface>
          );
        })}
      </>
    );
  }
  function about() {
    return (
      <Surface style={card}>
        <View style={row}>
          <Logo size={42} />
          {txt("DayMind 0.1.0", 19, p.text, 2)}
        </View>
        {txt(l("Try the demo", "体验演示"), 16, p.accent, 1)}
        {txt(
          l(
            "Add a task, open Assistant and review a plan. Start Focus from the menu. Check Insights after completing work.",
            "新增任务，在助手中查看计划。从菜单启动专注。完成任务后查看分析。",
          ),
        )}
        {sub(
          l(
            "Local rules, no cloud model. Data stays on this device unless you export it. Clearing browser storage removes it. Reminders need the app open.",
            "本地规则，无云端模型。数据仅保存在当前设备，除非主动导出。清除浏览器数据将删除记录。提醒需要保持应用打开。",
          ),
        )}
        {link(ArrowUpRight, "GitHub", () =>
          Linking.openURL("https://github.com/chuaudarymuhammadusman/daymind"),
        )}
      </Surface>
    );
  }
  function panel() {
    if (sheet === "chatHistory")
      return (
        <ChatHistory
          data={d}
          clear={() => {
            change({ chat: undefined });
            close();
          }}
        />
      );
    if (sheet === "chatPlan" && d.chat?.draft)
      return (
        <ChatPlan
          data={d}
          today={today}
          minute={minute}
          name={name}
          field={field}
          chip={chip}
          button={button}
          change={(draft) => change({ chat: { ...d.chat!, draft } })}
          apply={(slots) => {
            const draft = d.chat!.draft!;
            const tasks = slots.map((t) => ({ ...t, id: id() }));
            const notes = draft.remind
              ? tasks.map((t) => ({
                  link: t.id,
                  id: id(),
                  title: t.title,
                  area: t.area,
                  planned: true,
                  alarm: new Date(
                    t.day + "T" + clock(t.start!) + ":00",
                  ).getTime(),
                }))
              : [];
            const text =
              l("Saved to Calendar", "已保存至日历") +
              " · " +
              draft.day +
              " · " +
              draft.title;
            log(
              { kind: "plan", text },
              {
                tasks: [...d.tasks, ...tasks],
                notes: [...d.notes, ...notes],
                chat: addTurn(
                  {
                    ...d.chat!,
                    draft: undefined,
                    last: { tasks, notes, draft },
                  },
                  "",
                  text,
                ),
              },
            );
            remember(undefined);
            filter(-1);
            select(draft.day!);
            navigate(2);
          }}
        />
      );
    if (sheet === "confirmMove")
      return (
        <>
          {txt(l("Change this fixed appointment?", "修改固定预约？"))}
          {txt(
            edit.title +
              " · " +
              edit.day +
              " " +
              time +
              " · " +
              mins +
              l(" min", " 分钟"),
          )}
          {button(l("Confirm change", "确认修改"), () => save(true), Check)}
          {button(
            l("Back to task", "返回任务"),
            () => open("task"),
            PenLine,
            true,
          )}
        </>
      );
    if (sheet === "task")
      return (
        <>
          {field(
            l("Task name", "任务名称"),
            edit.title,
            (title) => update({ ...edit, title }),
            l("What needs doing?", "要做什么？"),
          )}
          {workspace(edit.area, (area) => update({ ...edit, area }))}
          <View style={row}>
            <View style={{ flex: 1.45 }}>
              {field(
                l("Date", "日期"),
                edit.day,
                (day) => update({ ...edit, day }),
                "YYYY-MM-DD",
              )}
            </View>
            <View style={grow}>
              {field(l("Time", "时间"), time, setTime, "HH:MM")}
            </View>
          </View>
          <View style={wrap}>
            {chip(l("Today", "今天"), edit.day === today, () =>
              update({ ...edit, day: today }),
            )}
            {chip(l("Tomorrow", "明天"), edit.day === shift(today, 1), () =>
              update({ ...edit, day: shift(today, 1) }),
            )}
          </View>
          <View style={row}>
            <View style={grow}>
              {field(l("Minutes", "分钟"), mins, setMins)}
            </View>
            <View style={{ flex: 1.5 }}>
              {field(
                l("Deadline (optional)", "截止日期（可选）"),
                edit.due,
                (due) => update({ ...edit, due }),
                "YYYY-MM-DD",
              )}
            </View>
          </View>
          <View style={wrap}>
            {chip(l("High priority", "高优先级"), edit.high, () =>
              update({ ...edit, high: !edit.high }),
            )}
            {chip(l("Fixed event", "固定日程"), edit.fixed, () =>
              update({ ...edit, fixed: !edit.fixed }),
            )}
          </View>
          {field(
            l("Steps · one per line", "步骤 · 每行一步"),
            edit.steps.join("\n"),
            (s) => update({ ...edit, steps: s.split("\n") }),
            "",
            true,
          )}
          {!!error && txt(error, 14, p.warn)}
          {button(l("Save task", "保存任务"), () => save(), Check)}
          {exists &&
            button(
              l("Delete task", "删除任务"),
              () => open("delete"),
              Trash2,
              true,
            )}
        </>
      );
    if (sheet === "delete")
      return (
        <>
          {txt(edit.title)}
          {button(
            l("Confirm deletion", "确认删除"),
            () => {
              act(edit, "delete", {
                tasks: d.tasks.filter((t) => t.id !== edit.id),
                notes: d.notes
                  .filter((n) => !n.planned || n.link !== edit.id)
                  .map((n) =>
                    n.link === edit.id ? { ...n, link: undefined } : n,
                  ),
              });
              close();
            },
            Trash2,
          )}
        </>
      );
    if (sheet === "studio") return <ThemeStudio {...prefs} />;
    if (sheet === "quick")
      return (
        <>
          <Preferences {...prefs} />
          {reduce &&
            sub(
              l(
                "Reduced motion is enabled on your device.",
                "设备已开启减弱动态效果。",
              ),
            )}
        </>
      );
    if (sheet === "menu")
      return (
        <>
          {titles
            .slice(5)
            .map((t, i) => link(icons[i + 5], word(t), () => navigate(i + 5)))}
        </>
      );
    if (sheet === "plan" || sheet === "rescue") return schedule();
    if (sheet === "draft")
      return (
        <>
          {sub(
            l(
              "Review estimates before saving. Defaults are today and 30 minutes. Edit the original text to change dates or durations.",
              "保存前请确认预估。默认今天和30分钟。修改原文可更改日期或时长。",
            ),
          )}
          {drafts.map((t) => (
            <View key={t.id} style={row}>
              <View style={grow}>
                {txt(t.title, 16, p.text, 1)}
                {sub(
                  date(t.day) +
                    " · " +
                    t.minutes +
                    l(" min", "分钟") +
                    (t.high ? l(" · Priority", " · 优先") : ""),
                )}
              </View>
              {icon(X, l("Remove ", "移除") + t.title, () =>
                preview(drafts.filter((x) => x.id !== t.id)),
              )}
            </View>
          ))}
          {drafts.length > 0 &&
            button(
              l("Save tasks", "保存任务"),
              () => {
                set(
                  drafts.reduce(
                    (state, t) =>
                      record(state, {
                        kind: "add",
                        task: t.id,
                        text: t.title,
                        area: t.area,
                      }),
                    { ...d, tasks: [...d.tasks, ...drafts] },
                  ),
                );
                type("");
                choose(0);
                search("");
                navigate(1);
              },
              Check,
            )}
          {button(l("Edit text", "修改原文"), close, PenLine, true)}
        </>
      );
    if (sheet === "note" || sheet === "alarm")
      return (
        <>
          {field(
            l("Text", "内容"),
            memo.title,
            (title) => write({ ...memo, title }),
            "",
            true,
          )}
          {workspace(memo.area, (area) => write({ ...memo, area }))}
          {sheet === "alarm" && (
            <>
              {field(l("Date", "日期"), alarmDate, calendar, "YYYY-MM-DD")}
              {field(l("Time", "时间"), alarmTime, alarm, "HH:MM")}
            </>
          )}
          {sub(l("Linked task", "关联任务"))}
          <View style={wrap}>
            {chip(l("None", "无"), !memo.link, () =>
              write({ ...memo, link: undefined }),
            )}
            {active.map((t) =>
              chip(name(t), memo.link === t.id, () =>
                write({ ...memo, link: t.id }),
              ),
            )}
          </View>
          {!!error && txt(error, 14, p.warn)}
          {button(l("Save", "保存"), saveNote, Check)}
          {d.notes.some((n) => n.id === memo.id) &&
            button(l("Delete", "删除"), () => open("delnote"), Trash2, true)}
        </>
      );
    if (sheet === "delnote")
      return button(
        l("Confirm deletion", "确认删除"),
        () => {
          change({ notes: d.notes.filter((x) => x.id !== memo.id) });
          close();
        },
        Trash2,
      );
    if (sheet === "demo")
      return (
        <>
          {txt(
            l(
              "Both options replace tasks, notes, activity, chat and planning preferences. Your name and appearance stay. Export first to keep a copy.",
              "两种选择都会替换任务、笔记、活动、聊天和规划偏好，保留称呼与外观。请先导出备份。",
            ),
          )}
          {button(l("Export my data", "导出数据"), download, Download, true)}
          {button(
            l("Reset demo", "重置演示"),
            () => open("resetDemo"),
            RotateCcw,
            true,
          )}
          {button(
            l("Start empty", "清空并开始"),
            () => open("resetEmpty"),
            Plus,
          )}
        </>
      );
    if (sheet.startsWith("reset"))
      return (
        <>
          {txt(
            l(
              "This will erase your current planner. This cannot be undone.",
              "删除本地计划，无法撤销。",
            ),
          )}
          {button(
            l("Erase and continue", "清除并继续"),
            () => reset(sheet === "resetDemo"),
            Trash2,
          )}
        </>
      );
    if (sheet === "finished")
      return (
        <>
          {txt(
            l(
              "Session saved. Take a short break.",
              "已保存专注记录，休息一下。",
            ),
          )}
          {button(word(titles[10]), () => navigate(10))}
        </>
      );
    return txt(l("Export unavailable. Try again.", "导出失败，请重试。"));
  }
  const labels: Record<string, string> = {
    task: exists ? l("Edit task", "编辑任务") : l("New task", "新增任务"),
    menu: "DayMind",
    chatHistory: l("Chat history", "聊天记录"),
    chatPlan: l("Preview schedule", "预览计划"),
    studio: l("Theme Studio", "主题工作室"),
    quick: l("Quick settings", "快捷设置"),
    plan: l("Plan my day", "规划今天"),
    rescue: l("Rescue my day", "重新规划"),
    draft: l("Review tasks", "查看任务"),
    note: l("Note", "笔记"),
    alarm: l("Reminder", "提醒"),
    demo: l("Manage local data", "管理本地数据"),
    finished: l("Focus complete", "专注完成"),
    exportError: l("Export", "导出"),
  };
  if (!ready && failure)
    return (
      <SafeAreaView
        style={{ flex: 1, backgroundColor: p.bg, padding: 24, gap: 18 }}
      >
        <View style={row}>
          <Logo size={38} />
          {txt("DayMind")}
        </View>
        {txt(
          "Unable to read storage. Your data has not been overwritten. Check storage permissions and reopen.",
        )}{" "}
        {button("Retry", () => {
          AsyncStorage.getItem(key)
            .then((s) => {
              const data = s ? JSON.parse(s) : fresh();
              if (
                data.v === 1 &&
                Array.isArray(data.tasks) &&
                Array.isArray(data.events) &&
                Array.isArray(data.notes)
              ) {
                set(restorePlanner(data));
                loaded(true);
              }
            })
            .catch(() => fail("read"));
        })}
      </SafeAreaView>
    );
  if (!ready || (!fonts && !fontError))
    return (
      <View
        style={{
          flex: 1,
          backgroundColor: p.bg,
          alignItems: "center",
          justifyContent: "center",
          gap: 10,
        }}
      >
        <Logo size={90} />
        <ActivityIndicator color={p.accent} />
      </View>
    );
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: p.bg }}>
      <skin.Provider value={{ dark, zh, p, fonts, studio: d.studio ?? {} }}>
        <MotionEnabled.Provider value={motion}>
          <StatusBar style={dark ? "light" : "dark"} />
          <View
            aria-hidden={!!sheet}
            importantForAccessibility={sheet ? "no-hide-descendants" : "auto"}
            style={{
              flex: 1,
              flexDirection: "row",
              alignSelf: "center",
              width: "100%",
              maxWidth: 1360,
            }}
          >
            {wide && <Sidebar {...sidebar} />}
            <View style={{ ...grow, minWidth: 0, overflow: "hidden" }}>
              <Header
                {...sidebar}
                wide={wide}
                menu={() => open("menu")}
                notify={() => {
                  find("");
                  filter(-1);
                  navigate(6);
                }}
                alert={!!alerts.length}
                add={() => editor()}
                manage={() => open("demo")}
              />
              {failure === "write" &&
                txt(
                  l(
                    "Storage full or blocked. Changes may be lost.",
                    "存储失败，更改可能丢失。",
                  ),
                  14,
                  p.warn,
                )}
              {area >= 0 &&
                tab !== 0 &&
                [1, 2, 3, 5, 6, 7, 10].includes(tab) &&
                touch(
                  l("Clear filter", "清除筛选"),
                  () => filter(-1),
                  <>
                    {txt(word(areas[area]), 14, p.areas[area], 1)}
                    <X size={16} color={p.sub} />
                  </>,
                  row,
                )}
              {current &&
                tab !== 7 &&
                touch(
                  word(titles[7]),
                  () => navigate(7),
                  txt(
                    word(titles[7]) +
                      " · " +
                      Math.ceil(remaining / 60) +
                      l(" min", "分钟"),
                    14,
                    p.mint,
                    1,
                  ),
                )}
              {alerts.length > 0 &&
                tab !== 6 &&
                touch(
                  l("Due reminders", "到期提醒"),
                  () => {
                    filter(-1);
                    find("");
                    navigate(6);
                  },
                  txt(alerts[0].title, 15, p.warn, 1),
                )}

              <Arrival route={tab} style={grow}>
                <ElasticScroll
                  route={tab}
                  ref={scroll}
                  testID="page-scroll"
                  style={grow}
                  onScroll={(event) => {
                    positions.current[tab] = Math.max(
                      0,
                      event.nativeEvent.contentOffset.y,
                    );
                  }}
                  scrollEventThrottle={16}
                  keyboardShouldPersistTaps="handled"
                  showsVerticalScrollIndicator={false}
                  contentContainerStyle={{
                    width: "100%",
                    maxWidth: tab === 0 ? undefined : 780,
                    alignSelf: "center",
                    paddingHorizontal: wide
                      ? width >= 1000
                        ? 32
                        : 22
                      : small
                        ? 13
                        : 16,
                    paddingTop: wide ? 11 : 6,
                    paddingBottom: wide ? 45 : 128,
                    gap:
                      d.studio?.spacing ?? (tab === 0 ? (wide ? 22 : 16) : 15),
                  }}
                >
                  {[
                    home,
                    tasks,
                    dates,
                    assistant,
                    profile,
                    notes,
                    notes,
                    focusPage,
                    historyPage,
                    memory,
                    insights,
                    settings,
                    about,
                  ][tab]()}
                </ElasticScroll>
              </Arrival>
              {!wide && <Dock {...navigation} still={d.starStill} />}
            </View>
          </View>
          <Modal
            visible={!!sheet}
            transparent
            onRequestClose={close}
            animationType="none"
          >
            <KeyboardAvoidingView
              style={{
                flex: 1,
                justifyContent: wide ? "center" : "flex-end",
                backgroundColor: p.veil,
                paddingTop: insets.top + 12,
              }}
              behavior={Platform.OS === "ios" ? "padding" : undefined}
            >
              <Pressable
                style={StyleSheet.absoluteFill}
                accessibilityRole="button"
                onPress={close}
                accessibilityLabel={l("Cancel", "取消")}
              />
              <Arrival
                vertical
                route={sheet}
                style={{
                  width: "100%",
                  maxWidth: sheet === "quick" ? 450 : 550,
                  alignSelf: "center",
                  maxHeight: "95%",
                  backgroundColor:
                    sheet === "quick" || sheet === "menu"
                      ? "transparent"
                      : p.card,
                  borderTopLeftRadius: 26,
                  borderTopRightRadius: 26,
                  borderRadius: wide ? 26 : 0,
                  paddingHorizontal: small ? 15 : 21,
                  paddingBottom: insets.bottom + 12,
                }}
              >
                {(sheet === "quick" || sheet === "menu") && (
                  <Glass radius={26} />
                )}
                <View
                  style={{
                    ...row,
                    justifyContent: "space-between",
                    paddingVertical: 9,
                  }}
                >
                  <View style={{ ...row, ...grow, gap: 5 }}>
                    {sheet === "menu" && <Logo size={34} />}
                    {txt(
                      labels[sheet] || l("Are you sure?", "确定吗？"),
                      21,
                      p.text,
                      2,
                    )}
                  </View>
                  {icon(X, l("Close", "关闭"), close)}
                </View>
                {sheet === "menu" && height >= 560 && (
                  <View style={{ paddingBottom: 12 }}>
                    <Preferences {...prefs} compact />
                  </View>
                )}
                <ElasticScroll
                  route={sheet}
                  testID="panel-scroll"
                  keyboardShouldPersistTaps="handled"
                  contentContainerStyle={{ gap: 13, paddingBottom: 14 }}
                >
                  {sheet === "menu" && height < 560 && (
                    <Preferences {...prefs} compact />
                  )}
                  {!!sheet && panel()}
                </ElasticScroll>
              </Arrival>
            </KeyboardAvoidingView>
          </Modal>
        </MotionEnabled.Provider>
      </skin.Provider>
    </SafeAreaView>
  );
}
