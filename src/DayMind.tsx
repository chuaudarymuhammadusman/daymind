import {
  MotionEnabled,
  useReducedMotion,
  Face,
  Progress,
  FocusDial,
} from "./Motion";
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
import { SvgXml } from "react-native-svg";
import {
  Menu,
  House,
  ListChecks,
  CalendarDays,
  Sparkles,
  UserRound,
  Plus,
  BriefcaseBusiness,
  GraduationCap,
  Target,
  Sun,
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
  LockKeyhole,
  Trash2,
  RotateCcw,
  ArrowRight,
  Zap,
  PenLine,
  Download,
  Inbox,
  Flag,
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
  rank,
  record,
  plan,
  dump,
  learned,
  suggestion,
} from "./domain";
import { panorama } from "./art";
import { colors } from "./palette";
const key = "daymind.v1";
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
const symbols = [BriefcaseBusiness, GraduationCap, Target, Sun];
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
const skies = [0, 1, 2].map(panorama);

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
  const [d, set] = useState<Data>(() => fresh());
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
    [eventFilter, eventType] = useState(""),
    [variant, vary] = useState(0);
  const scroll = useRef<React.ComponentRef<typeof ScrollView>>(null);
  const reduce = useReducedMotion(),
    motion = !reduce && !d.still;
  const scheme = useColorScheme(),
    dark = d.theme === "system" ? scheme === "dark" : d.theme === "dark",
    p = colors(dark);
  const { width } = useWindowDimensions(),
    wide = width >= 820,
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
  const agenda = active.filter((t) => t.day === today),
    complete = agenda.filter((t) => t.done).length;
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
  function navigate(n: number) {
    close();
    go(n);
    scroll.current?.scrollTo({ y: 0, animated: false });
  }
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
          set(parsed);
          vary(parsed.landscape || 0);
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
  function change(part: Partial<Data>) {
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
  function save() {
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
    act(t, exists ? "edit" : "add", {
      tasks: [...d.tasks.filter((x) => x.id !== t.id), t],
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
          { ...memo, alarm: ping },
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
    vary(0);
    eventType("");
    length(25);
    set({ ...fresh(demo), still: d.still, lang: d.lang, theme: d.theme });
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
    fontFamily: fonts
      ? ["Manrope_500Medium", "Manrope_700Bold", "Manrope_800ExtraBold"][bold]
      : undefined,
    fontSize: size,
    color,
    lineHeight: Math.ceil(size * 1.39),
    letterSpacing: size >= 23 ? -0.8 : 0,
  });
  const txt = (s: React.ReactNode, size = 15, c = p.text, b = 0) => (
    <Text style={textStyle(size, c, b)}>{s}</Text>
  );
  const sub = (s: React.ReactNode) => txt(s, 13, p.sub);
  const card: ViewStyle = {
    padding: 16,
    borderRadius: 21,
    backgroundColor: p.card,
    gap: 12,
    borderWidth: 1,
    borderColor: p.line,
  };
  const touch = (
    label: string,
    fn: () => void,
    content: React.ReactNode,
    style: ViewStyle = {},
    key?: string,
    selected?: boolean,
  ) => (
    <Pressable
      key={key}
      accessibilityLabel={label}
      accessibilityRole="button"
      accessibilityState={{ selected }}
      onPress={fn}
      style={({ pressed }) => [
        {
          minHeight: 44,
          minWidth: 44,
          alignItems: "center",
          justifyContent: "center",
          opacity: pressed ? 0.62 : 1,
        },
        style,
      ]}
    >
      {content}
    </Pressable>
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
        {I && <I size={18} color={soft ? p.accent : p.on} />}
        {txt(s, 14, soft ? p.accent : p.on, 2)}
      </>,
      {
        ...row,
        paddingHorizontal: 16,
        minHeight: 49,
        borderRadius: 16,
        backgroundColor: soft ? p.accent + "19" : p.accent,
      },
    );
  const chip = (s: string, on: boolean, fn: () => void, c = p.accent) =>
    touch(
      s,
      fn,
      txt(s, 13, on ? c : p.sub, 1),
      {
        minHeight: 40,
        paddingHorizontal: 13,
        borderRadius: 14,
        backgroundColor: on ? c + "20" : p.card,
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
            backgroundColor: p.bg,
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
        <I size={20} color={p.accent} />
        <View style={grow}>
          {txt(label, 15, p.text, 1)}
          {!!info && sub(info)}
        </View>
        <ChevronRight size={17} color={p.sub} />
      </>,
      { ...row, gap: 14, minHeight: 52 },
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
    <View style={{ ...card, alignItems: "center", paddingVertical: 24 }}>
      <Inbox color={p.sub} size={24} />
      {sub(s)}
    </View>
  );
  const nav = (n: number, side = false) => {
    const I = icons[n],
      c = tab === n ? p.accent : p.sub;
    return touch(
      word(titles[n]),
      () => navigate(n),
      <>
        {!side && n === tab && (
          <View
            style={{
              position: "absolute",
              top: -3,
              backgroundColor: c,
              width: 28,
              height: 3,
              borderRadius: 2,
            }}
          />
        )}
        <I
          color={c}
          size={side ? 20 : 22}
          strokeWidth={tab === n ? 2.5 : 1.75}
        />
        {txt(word(titles[n]), side ? 14 : small ? 10 : 11, c, 1)}
      </>,
      side
        ? {
            ...row,
            paddingHorizontal: 16,
            borderRadius: 14,
            justifyContent: "flex-start",
            backgroundColor: n === tab ? p.accent + "18" : "transparent",
          }
        : { flex: 1, minHeight: 61, gap: 4 },
      String(n),
      tab === n,
    );
  };
  function item(t: Task, withDay = false) {
    const c = p.areas[t.area],
      I = symbols[t.area];
    return (
      <View
        key={t.id}
        style={{
          ...row,
          gap: 0,
          backgroundColor: p.card,
          borderRadius: 18,
          paddingVertical: 5,
          paddingHorizontal: 4,
        }}
      >
        {touch(
          (t.done ? l("Reopen ", "重开") : l("Complete ", "完成")) + name(t),
          () => toggle(t),
          <View
            style={{
              borderRadius: 8,
              borderWidth: 1.7,
              borderColor: t.done ? p.mint : c,
              height: 22,
              width: 22,
              backgroundColor: t.done ? p.mint : "transparent",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            {t.done && <Check size={15} color={p.bg} strokeWidth={3} />}
          </View>,
        )}
        {touch(
          name(t),
          () => editor(t),
          <>
            <View style={{ gap: 5, ...grow }}>
              <Text
                style={[
                  textStyle(15, t.done ? p.sub : p.text, 1),
                  { textDecorationLine: t.done ? "line-through" : "none" },
                ]}
              >
                {name(t)}
              </Text>
              <View style={{ ...wrap, gap: 5 }}>
                <I size={13} color={c} />
                {txt(word(areas[t.area]), 12, c, 1)}
                {txt(
                  "· " +
                    (withDay ? date(t.day) + " · " : "") +
                    (t.start === null ? "" : clock(t.start) + " · ") +
                    t.minutes +
                    l(" min", "分钟"),
                  12,
                  p.sub,
                )}
                {t.fixed && <LockKeyhole size={12} color={p.sub} />}
                {t.high && <Flag size={13} color={p.warn} />}
                {!!t.due &&
                  txt(
                    l("Due ", "截止 ") + date(t.due),
                    12,
                    t.due < today ? p.warn : p.sub,
                  )}
              </View>
            </View>
            <ChevronRight size={17} color={p.sub} />
          </>,
          {
            ...row,
            flex: 1,
            minHeight: 64,
            paddingHorizontal: 6,
            paddingRight: 11,
          },
        )}
      </View>
    );
  }
  const list = (tasks: Task[], withDay = false) =>
    tasks.length
      ? tasks.map((t) => item(t, withDay))
      : empty(l("No tasks here yet", "暂无任务"));
  const banner = () =>
    touch(
      l("Demo data", "示例数据"),
      () => open("demo"),
      <>
        <View
          style={{
            width: 6,
            height: 6,
            borderRadius: 4,
            backgroundColor: p.mint,
          }}
        />
        {txt(l("Guest demo", "访客演示"), 12, p.sub, 1)}
      </>,
      { ...row, gap: 6, minHeight: 40 },
    );
  function home() {
    const hr = now.getHours(),
      left = agenda.length - complete;
    return (
      <>
        <View style={{ gap: 3 }}>
          {txt(
            date(today, true) +
              "  ·  " +
              clock(minute) +
              (small && d.demo ? l(" · Guest demo", " · 访客演示") : ""),
            14,
            p.sub,
            1,
          )}
          {txt(
            hr < 12
              ? l("Good morning", "早上好")
              : hr < 18
                ? l("Good afternoon", "下午好")
                : l("Good evening", "晚上好"),
            small ? 28 : 32,
            p.text,
            2,
          )}
        </View>
        <View
          style={{
            borderRadius: 25,
            overflow: "hidden",
            backgroundColor: "#382D68",
            justifyContent: "center",
            minHeight: 172,
          }}
        >
          <View style={StyleSheet.absoluteFill}>
            <SvgXml xml={skies[variant]} width="100%" height="100%" />
          </View>
          <View style={{ position: "absolute", right: "1%", top: "9%" }}>
            <Face size={Math.min(168, width * 0.38)} />
          </View>
          <View
            style={{
              padding: 20,
              gap: 8,
              alignItems: "flex-start",
              width: "66%",
            }}
          >
            {txt(
              left
                ? left + l(left === 1 ? " task left" : " tasks left", " 个待办")
                : l("All clear!", "已完成！"),
              small ? 20 : 23,
              "#FFF",
              2,
            )}
            {txt(
              complete +
                l(" of ", " / ") +
                agenda.length +
                l(" completed", " 已完成"),
              13,
              "#E6E0FF",
              1,
            )}
            <View
              style={{
                height: 5,
                borderRadius: 4,
                width: "90%",
                backgroundColor: "#FFFFFF35",
                marginBottom: 7,
              }}
            >
              <Progress value={agenda.length ? complete / agenda.length : 0} />
            </View>
            {touch(
              l("Plan my day", "规划今天"),
              () => open("plan"),
              <>
                <Sparkles size={16} color="#30205E" />
                {txt(l("Plan my day", "规划今天"), 13, "#30205E", 2)}
              </>,
              {
                ...row,
                gap: 7,
                backgroundColor: "#F4F0FF",
                borderRadius: 14,
                paddingHorizontal: 15,
              },
            )}
          </View>
        </View>
        <View style={{ gap: 10 }}>
          {section(
            l("Workspaces", "工作区"),
            area >= 0 ? l("Clear", "清除") : undefined,
            () => filter(-1),
          )}
          <View style={row}>
            {areas.map((a, i) => {
              const I = symbols[i],
                c = p.areas[i];
              return touch(
                word(a),
                () => filter(area === i ? -1 : i),
                <>
                  <View
                    style={{
                      borderRadius: 13,
                      backgroundColor: c + "20",
                      padding: 9,
                    }}
                  >
                    <I size={21} color={c} strokeWidth={2} />
                  </View>
                  {txt(word(a), 13, area === i ? c : p.text, 1)}
                </>,
                {
                  flex: 1,
                  gap: 7,
                  paddingVertical: 11,
                  borderRadius: 19,
                  borderWidth: 1,
                  borderColor: area === i ? c : p.line,
                  backgroundColor: area === i ? c + "14" : p.card,
                },
                String(i),
                area === i,
              );
            })}
          </View>
        </View>
        <View style={{ gap: 9 }}>
          {section(
            l("Today’s plan", "今日计划"),
            l("See all", "查看全部"),
            () => navigate(1),
          )}
          {overdue.length > 0 &&
            link(Flag, overdue.length + l(" overdue", " 个逾期"), () => {
              choose(3);
              navigate(1);
            })}
          {list(
            [
              ...agenda.filter((t) => !t.done),
              ...agenda.filter((t) => t.done),
            ].slice(0, 5),
          )}
        </View>
        {smart()}
        <View style={card}>
          {link(Timer, l("Start focus", "开始专注"), () => beginFocus())}
          {link(StickyNote, l("Add note", "新增笔记"), () => newNote())}
        </View>
      </>
    );
  }
  function smart() {
    return (
      <View style={card}>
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
      </View>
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
    return (
      <>
        {field("", q, search, l("Search tasks", "搜索任务"))}
        <View style={wrap}>
          {[
            l("All", "全部"),
            l("Priority", "优先"),
            l("Inbox", "收件箱"),
            l("Overdue", "逾期"),
            l("Done", "完成"),
          ].map((s, i) => chip(s, mode === i, () => choose(i)))}
        </View>
        <View style={{ gap: 9 }}>
          {list(
            rows.sort(
              (a, b) => Number(a.done) - Number(b.done) || byTime(a, b),
            ),
            true,
          )}
        </View>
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
        <View style={row}>
          {[l("Day", "日"), l("Week", "周"), l("Month", "月")].map((s, i) =>
            chip(s, view === i, () => show(i)),
          )}
          <View style={grow} />
          {chip(l("Today", "今天"), selected === today, () => select(today))}
        </View>
        <View style={card}>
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
            <View style={{ flexDirection: "row", flexWrap: "wrap" }}>
              {Array.from({ length: view === 2 ? 42 : 7 }, (_, i) => {
                const day = shift(start, i),
                  on = day === selected,
                  has = active.some((t) => t.day === day);
                return touch(
                  day,
                  () => select(day),
                  <>
                    {i < 7 &&
                      txt(
                        (zh ? "日一二三四五六" : "SMTWTFS")[i],
                        11,
                        on ? p.on : p.sub,
                        1,
                      )}
                    {txt(
                      +day.slice(8),
                      14,
                      on ? p.on : day === today ? p.accent : p.text,
                      1,
                    )}
                    <View
                      style={{
                        height: 4,
                        width: 4,
                        borderRadius: 4,
                        backgroundColor: has
                          ? on
                            ? p.on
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
                    backgroundColor: on ? p.accent : "transparent",
                    minHeight: i < 7 ? 60 : 44,
                    opacity:
                      view === 2 && day.slice(0, 7) !== first.slice(0, 7) && !on
                        ? 0.48
                        : 1,
                  },
                  day,
                  on,
                );
              })}
            </View>
          )}
        </View>
        {section(date(selected, true), l("Add block", "添加日程"), () =>
          editor(),
        )}
        {list(active.filter((t) => t.day === selected))}
      </>
    );
  }
  function assistant() {
    return (
      <>
        <View style={{ alignItems: "center", gap: 4 }}>
          <Face size={118} />
          {txt(l("What’s on your mind?", "今天想做什么？"), 22, p.text, 2)}
          {sub(l("Local planner · Works offline", "本地规划 · 离线可用"))}
        </View>
        <View style={card}>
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
        </View>
        <View style={card}>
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
            l("Include missed tasks and rebuild today", "重新安排未完成的任务"),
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
        </View>
        {smart()}
      </>
    );
  }
  function schedule() {
    const rescue = sheet === "rescue",
      result = plan(
        d.tasks,
        today,
        minute,
        area,
        rescue,
        pref.choice === "late",
      );
    return (
      <>
        {sub(
          l(
            "Today · 08:00–22:00 · Local time. Fixed and finished blocks stay put. Closest deadlines come first.",
            "今天 08:00–22:00 · 本地时间。保留固定和已完成日程，截止日期早的优先。",
          ),
        )}
        {pref.choice === "late" &&
          sub(l("Afternoon preference applied", "已应用下午偏好"))}
        {result.changes
          .filter((t) => t.start !== null)
          .map((t) => {
            const old = d.tasks.find((x) => x.id === t.id)!;
            return (
              <View key={t.id} style={row}>
                <View style={grow}>
                  {txt(name(t), 15, p.text, 1)}
                  {sub(
                    date(old.day) +
                      " · " +
                      (old.start === null
                        ? l("Unscheduled", "未安排")
                        : clock(old.start)),
                  )}
                </View>
                {txt(
                  "→ " + clock(t.start!) + "–" + clock(t.start! + t.minutes),
                  14,
                  p.mint,
                  1,
                )}
              </View>
            );
          })}
        {!!result.left.length &&
          txt(
            l(
              "Won’t fit · Keep unscheduled on the task list",
              "时间不足 · 留在任务列表中",
            ),
            15,
            p.warn,
            1,
          )}
        {result.left.map((t) => (
          <View key={t.id}>{txt(name(t))}</View>
        ))}
        {result.changes.length
          ? button(
              l("Apply schedule", "确认计划"),
              () => {
                const changes = new Map(result.changes.map((t) => [t.id, t]));
                log(
                  { kind: "plan", text: date(today) },
                  { tasks: d.tasks.map((t) => changes.get(t.id) || t) },
                );
                filter(-1);
                select(today);
                navigate(2);
              },
              Check,
            )
          : sub(
              l(
                "No flexible tasks to schedule. Add a task first.",
                "没有可规划的任务，请先添加。",
              ),
            )}
      </>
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
            <View key={n.id} style={card}>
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
                          ? { ...x, alarm: Date.now() + 600000 }
                          : x,
                      ),
                    }),
                  )}
                  {chip(l("Dismiss", "关闭"), false, () =>
                    change({ notes: d.notes.filter((x) => x.id !== n.id) }),
                  )}
                </View>
              )}
            </View>
          );
        })}
      </>
    );
  }
  function focusPage() {
    const target = d.tasks.find(
      (t) => t.id === (current ? current.task : focus),
    );
    return (
      <>
        <View style={{ ...card, alignItems: "center", paddingVertical: 26 }}>
          <FocusDial
            value={remaining / ((current?.length || duration) * 60)}
            color={p.mint}
            base={p.line}
          />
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
            <View style={wrap}>
              {[1, 15, 25, 50].map((n) =>
                chip(n + l(" min", "分钟"), duration === n, () => length(n)),
              )}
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
        </View>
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
    return (
      <>
        <View style={card}>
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
        </View>
        <View style={card}>
          {txt(l("My preferred hours", "偏好时段"), 17, p.text, 2)}
          {sub(
            l(
              "Your choice overrides learned patterns.",
              "手动设置优先于学习结果。",
            ),
          )}
          <View style={wrap}>
            {(["", "early", "late"] as const).map((v, i) =>
              chip(
                [
                  l("Auto", "自动"),
                  l("Morning", "早晨"),
                  l("After 2 pm", "下午两点后"),
                ][i],
                d.prefer === v,
                () => change({ prefer: v }),
              ),
            )}
          </View>
        </View>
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
        <View style={card}>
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
        </View>
        <View style={card}>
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
        </View>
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
        <View style={card}>
          {txt(l("Appearance", "外观"), 17, p.text, 2)}
          <View style={wrap}>
            {(["dark", "light", "system"] as const).map((v, i) =>
              chip(
                [l("Dark", "深色"), l("Light", "浅色"), l("System", "系统")][i],
                v === d.theme,
                () => change({ theme: v }),
              ),
            )}
          </View>
          <View style={wrap}>
            {chip(l("Motion", "动态效果"), !d.still, () =>
              change({ still: false }),
            )}
            {chip(l("Still", "静态"), !!d.still, () => change({ still: true }))}
          </View>
          {reduce &&
            sub(
              l(
                "Reduced motion is enabled on your device.",
                "设备已开启减弱动态效果。",
              ),
            )}
          {txt(l("Home landscape", "首页风景"), 16, p.text, 1)}
          <View style={wrap}>
            {[l("Dusk", "暮色"), l("Lagoon", "湖畔"), l("Sunset", "夕阳")].map(
              (v, i) =>
                chip(v, variant === i, () => {
                  vary(i);
                  change({ landscape: i });
                }),
            )}
          </View>
          {txt(l("Language", "语言"), 17, p.text, 2)}
          <View style={row}>
            {chip("English", !zh, () => change({ lang: "en" }))}
            {chip("简体中文", zh, () => change({ lang: "zh" }))}
          </View>
          {sub(
            l("Device time zone · ", "本地时区 · ") +
              Intl.DateTimeFormat().resolvedOptions().timeZone,
          )}
        </View>
        <View style={card}>
          {link(Brain, word(titles[9]), () => navigate(9))}
          {link(Download, l("Export my data", "导出数据"), download)}
          {link(RotateCcw, l("Manage local data", "管理本地数据"), () =>
            open("demo"),
          )}
        </View>
      </>
    );
  }
  function profile() {
    return (
      <>
        <View style={{ ...card, ...row }}>
          <Face size={78} />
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
        </View>
        <View style={card}>
          {[11, 9, 10, 8, 12].map((n) =>
            link(icons[n], word(titles[n]), () => navigate(n)),
          )}
        </View>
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
            <View key={i} style={card}>
              {t ? (
                link(History, label, () => editor(t), time)
              ) : (
                <>
                  {txt(label)}
                  {sub(time)}
                </>
              )}
            </View>
          );
        })}
      </>
    );
  }
  function about() {
    return (
      <View style={card}>
        {txt("DayMind 0.1.0", 19, p.text, 2)}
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
      </View>
    );
  }
  function panel() {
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
          {button(l("Save task", "保存任务"), save, Check)}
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
                notes: d.notes.map((n) =>
                  n.link === edit.id ? { ...n, link: undefined } : n,
                ),
              });
              close();
            },
            Trash2,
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
              "Both options replace all tasks, notes, activity and preferences on this device. Export first to keep a copy.",
              "两种选择都会替换设备上的任务、笔记、活动和偏好。请先导出备份。",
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
        {txt("DayMind")}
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
                set(data);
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
        style={{ flex: 1, backgroundColor: p.bg, justifyContent: "center" }}
      >
        <ActivityIndicator color={p.accent} />
      </View>
    );
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: p.bg }}>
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
            maxWidth: 1020,
          }}
        >
          {wide && (
            <ScrollView
              style={{
                maxWidth: 225,
                borderRightWidth: 1,
                borderColor: p.line,
              }}
              contentContainerStyle={{ padding: 16, gap: 6 }}
            >
              <View style={{ ...row, padding: 12 }}>
                <Sparkles color={p.accent} />
                {txt("DayMind", 21, p.text, 2)}
              </View>
              {titles.map((_, i) => nav(i, true))}
            </ScrollView>
          )}
          <View
            style={{
              ...grow,
              maxWidth: 660,
              marginHorizontal: "auto",
              width: "100%",
            }}
          >
            <View
              style={{
                ...row,
                paddingHorizontal: small ? 12 : 18,
                minHeight: 62,
                gap: 8,
              }}
            >
              {!wide &&
                icon(
                  tab > 4 ? ChevronLeft : Menu,
                  tab > 4 ? l("Back", "返回") : l("Menu", "菜单"),
                  () => (tab > 4 ? navigate(0) : open("menu")),
                  p.text,
                  { backgroundColor: p.card, borderRadius: 16 },
                )}
              <View style={grow}>
                {txt(
                  tab === 0 ? "DayMind" : word(titles[tab]),
                  tab === 0 ? 20 : 21,
                  p.text,
                  2,
                )}
              </View>
              {d.demo && tab === 0 && !small && banner()}
              {icon(
                Bell,
                l("Notification center", "通知中心"),
                () => {
                  find("");
                  filter(-1);
                  navigate(6);
                },
                alerts.length ? p.warn : p.sub,
              )}
              {tab <= 2 &&
                icon(Plus, l("Add task", "新增任务"), () => editor(), p.on, {
                  backgroundColor: p.accent,
                  borderRadius: 15,
                })}
            </View>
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
            <ScrollView
              key={tab}
              ref={scroll}
              style={grow}
              showsVerticalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
              contentContainerStyle={{
                paddingHorizontal: small ? 15 : 21,
                paddingTop: 9,
                paddingBottom: 100,
                gap: tab === 0 ? 20 : 15,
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
            </ScrollView>

            {!wide && (
              <View
                style={{
                  ...row,
                  gap: 0,
                  paddingHorizontal: 6,
                  backgroundColor: p.card,
                  paddingBottom: 4,
                  paddingTop: 3,
                  borderTopWidth: 1,
                  borderColor: p.line,
                }}
              >
                {titles.slice(0, 5).map((_, i) => nav(i))}
              </View>
            )}
          </View>
        </View>
        <Modal
          visible={!!sheet}
          transparent
          onRequestClose={close}
          animationType={motion ? "fade" : "none"}
        >
          <KeyboardAvoidingView
            style={{
              flex: 1,
              justifyContent: wide ? "center" : "flex-end",
              backgroundColor: "#05041199",
              paddingTop: insets.top + 12,
            }}
            behavior={Platform.OS === "ios" ? "padding" : undefined}
          >
            <Pressable
              style={StyleSheet.absoluteFill}
              onPress={close}
              accessibilityLabel={l("Cancel", "取消")}
            />
            <View
              style={{
                width: "100%",
                maxWidth: 550,
                alignSelf: "center",
                maxHeight: "95%",
                backgroundColor: p.card,
                borderTopLeftRadius: 26,
                borderTopRightRadius: 26,
                borderRadius: wide ? 26 : 0,
                paddingHorizontal: 21,
                paddingBottom: insets.bottom + 12,
              }}
            >
              <View
                style={{
                  ...row,
                  justifyContent: "space-between",
                  paddingVertical: 9,
                }}
              >
                {txt(
                  labels[sheet] || l("Are you sure?", "确定吗？"),
                  21,
                  p.text,
                  2,
                )}
                {icon(X, l("Close", "关闭"), close)}
              </View>
              <ScrollView
                keyboardShouldPersistTaps="handled"
                contentContainerStyle={{ gap: 13, paddingBottom: 14 }}
              >
                {!!sheet && panel()}
              </ScrollView>
            </View>
          </KeyboardAvoidingView>
        </Modal>
      </MotionEnabled.Provider>
    </SafeAreaView>
  );
}
