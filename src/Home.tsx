import { type Appearance, landscapeId, greetingKey } from "./appearance";
import { Lens } from "./DockMaterial";
import { Wallpaper } from "./Wallpaper";
import { useState, useEffect, useRef, useContext } from "react";
import { MotionEnabled } from "./Motion";
import {
  Animated,
  Platform,
  View,
  StyleSheet,
  useWindowDimensions,
} from "react-native";
import { SvgXml } from "react-native-svg";
import { LinearGradient } from "expo-linear-gradient";
import {
  Briefcase,
  GraduationCap,
  Target,
  Heart,
  CalendarDays,
  Check,
  Sparkles,
  ChevronRight,
  Clock3,
  Flag,
  StickyNote,
  Timer,
  ArrowUpRight,
  ArrowRight,
  Sun,
  Moon,
  Sunset,
  Plus,
} from "lucide-react-native";
import { Label, Tap, Surface, row, fill, useSkin } from "./Aurora";
import { Guest } from "./Navigation";
import { lifts, heroOverlay } from "./palette";
import { Logo } from "./Star";
import { Timeline } from "./Timeline";
import { objects } from "./landscape";
import { clock, type Task, type Data } from "./domain";
type Props = {
  data: Data & Appearance;
  agenda: Task[];
  today: string;
  minute: number;
  date: string;
  area: number;
  workspaces: string[];
  overdue: number;
  gap: { t?: Task; free: number };
  toggle: (t: Task) => void;
  edit: (t?: Task) => void;
  filter: (a: number) => void;
  name: (t: Task) => string;
  manage: () => void;
  plan: () => void;
  all: () => void;
  late: () => void;
  note: () => void;
  focus: (t?: Task) => void;
  dismiss: (t: Task) => void;
  assistant: () => void;
  calendar: () => void;
};
function Scene({ data }: { data: Props["data"] }) {
  const v = useRef(new Animated.Value(0)).current;
  const motion = useContext(MotionEnabled) && data.studio?.drift;
  useEffect(() => {
    if (!motion) return;
    const move = (toValue: number) =>
      Animated.timing(v, {
        toValue,
        duration: 18000,
        useNativeDriver: Platform.OS !== "web",
        isInteraction: false,
      });
    const animation = Animated.loop(Animated.sequence([move(1), move(0)]));
    animation.start();
    return () => animation.stop();
  }, [motion, v]);
  const photo = <Wallpaper id={landscapeId(data.landscape)} />;
  if (!motion) return photo;
  return (
    <Animated.View
      testID="wallpaper-drift"
      style={{
        ...StyleSheet.absoluteFill,
        transform: [
          { scale: 1.06 },
          {
            translateX: v.interpolate({
              inputRange: [0, 1],
              outputRange: [-6, 6],
            }),
          },
        ],
      }}
    >
      {photo}
    </Animated.View>
  );
}
function Landscape({
  data,
  agenda,
  plan,
  desktop,
}: Pick<Props, "data" | "agenda" | "plan"> & { desktop: boolean }) {
  const { p, zh, dark } = useSkin(),
    { width } = useWindowDimensions(),
    tiny = width < 360;
  const n = agenda.length,
    done = agenda.filter((t) => t.done).length,
    left = n - done;
  const title = left
    ? zh
      ? left + " 个待办"
      : left + (left === 1 ? " task left" : " tasks left")
    : zh
      ? "已完成！"
      : "All clear!";
  const copyWidth = desktop
    ? 0.49
    : width < 380
      ? 0.55
      : width < 490
        ? 0.5
        : 0.41;
  const cta = zh ? "规划今天" : "Plan my day";
  return (
    <View
      style={{
        overflow: "hidden",
        borderRadius: 26,
        backgroundColor: p.card,
        boxShadow: lifts(p).card,
        minHeight: desktop
          ? 235
          : Math.max(
              tiny ? 145 : 156,
              Math.min(268, (width - (width >= 740 ? 245 : 32)) * 0.425),
            ),
        justifyContent: "center",
      }}
    >
      <View
        testID={dark ? "scene-night" : "scene-day"}
        style={[StyleSheet.absoluteFill, { overflow: "hidden" }]}
      >
        <Scene data={data} />
        <LinearGradient
          style={StyleSheet.absoluteFill}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          colors={[p.bg, p.bg + "EE", p.bg + heroOverlay, p.bg + "00"]}
          locations={[0, copyWidth * 0.62, copyWidth, copyWidth + 0.19]}
        />
        <View
          style={{
            ...StyleSheet.absoluteFill,
            borderRadius: 26,
            borderColor: p.edge,
            borderWidth: 1.5,
          }}
        />
      </View>
      <View
        style={{
          alignItems: "flex-start",
          paddingVertical: 12,
          paddingLeft: desktop ? 29 : tiny ? 15 : 21,
          maxWidth: `${copyWidth * 100}%`,
          gap: 3,
        }}
      >
        <Label
          size={desktop ? 32 : tiny ? 21 : 25}
          color={p.heroText}
          weight={2}
        >
          {title}
        </Label>
        {!data.studio?.hidden?.includes("progress") && (
          <>
            <Label size={desktop ? 15 : 13} color={p.heroSub}>
              {zh
                ? done + " / " + n + " 已完成"
                : done + " of " + n + " completed"}
            </Label>
            <View
              style={{
                width: desktop ? 204 : tiny ? 121 : 152,
                backgroundColor: p.track,
                borderRadius: 6,
                marginTop: 5,
                marginBottom: 9,
              }}
            >
              <View
                style={{
                  height: 5,
                  borderRadius: 6,
                  backgroundColor: p.bar,
                  width: `${n ? (100 * done) / n : 0}%`,
                }}
              />
            </View>
          </>
        )}
        <Tap
          label={cta}
          action={plan}
          style={{
            ...row,
            paddingHorizontal: tiny ? 11 : 17,
            borderRadius: 24,
            backgroundColor: p.button,
            gap: 8,
            boxShadow: lifts(p).tile,
          }}
        >
          <Lens />
          <View>
            <Sparkles size={17} color={p.buttonText} />
          </View>
          <Label size={tiny ? 13 : 15} color={p.buttonText} weight={2}>
            {cta}
          </Label>
        </Tap>
      </View>
    </View>
  );
}
export function Home(props: Props) {
  const { p, zh } = useSkin(),
    { width } = useWindowDimensions(),
    desktop = width >= 1080,
    wide = width >= 740,
    small = width < 360;
  const { agenda, area, filter, workspaces, data, gap, minute } = props;
  const hidden = data.studio?.hidden ?? [];
  const [why, explain] = useState(false),
    candidate = gap.t;
  const greeting =
    greetingKey(minute) === "morning"
      ? zh
        ? "早上好"
        : "Good morning"
      : minute < 1080
        ? zh
          ? "下午好"
          : "Good afternoon"
        : zh
          ? "晚上好"
          : "Good evening";
  const Light =
    minute >= 1080 || minute < 360 ? Moon : minute < 720 ? Sun : Sunset;
  const work = (
    <View style={{ gap: 10 }}>
      <View style={{ ...row, justifyContent: "space-between", minHeight: 27 }}>
        <Label size={19} weight={2}>
          {zh ? "工作区" : "Workspaces"}
        </Label>
        {area >= 0 && (
          <Tap label={zh ? "清除" : "Clear"} action={() => filter(-1)}>
            <Label color={p.accent}>{zh ? "清除" : "Clear"}</Label>
          </Tap>
        )}
      </View>
      <View style={{ ...row, gap: small ? 6 : 9 }}>
        {workspaces.map((title, i) => {
          const count = data.tasks.filter(
            (t) => t.area === i && !t.done && t.day === props.today,
          ).length;
          const on = i === area;
          const Glyph = [Briefcase, GraduationCap, Target, Heart][i];
          return (
            <Tap
              key={title}
              label={title}
              selected={on}
              action={() => filter(on ? -1 : i)}
              style={{
                ...fill,
                minWidth: 0,
                borderRadius: 19,
                boxShadow: lifts(p).tile,
                backgroundColor: p.card,
                paddingVertical: 9,
                borderColor: on ? p.areas[i] : p.line,
                borderWidth: 1,
                gap: 2,
              }}
            >
              <LinearGradient
                pointerEvents="none"
                style={[
                  StyleSheet.absoluteFill,
                  { borderRadius: 18, borderWidth: 1.3, borderColor: p.edge },
                ]}
                colors={[p.sheen, p.tiles[i], on ? p.tiles[i] : p.raised]}
                locations={[0, 0.64, 1]}
              />
              <View
                testID={"art-" + i}
                pointerEvents="none"
                style={{ zIndex: 1 }}
              >
                {data.studio?.icons && data.studio.icons !== "glass" ? (
                  <Glyph
                    size={small ? 35 : 41}
                    color={p.areas[i]}
                    fill={data.studio.icons === "solid" ? p.areas[i] : "none"}
                  />
                ) : (
                  <SvgXml
                    xml={objects[i]}
                    width={small ? 35 : 41}
                    height={small ? 35 : 41}
                  />
                )}
              </View>
              <Label size={small ? 13 : 15} weight={2}>
                {title}
              </Label>
              <Label size={12} color={p.areas[i]}>
                {zh
                  ? count + " 项"
                  : count + (count === 1 ? " task" : " tasks")}
              </Label>
              {on && (
                <Check
                  style={{ position: "absolute", top: 6, right: 6 }}
                  size={13}
                  color={p.areas[i]}
                />
              )}
            </Tap>
          );
        })}
      </View>
    </View>
  );
  const remaining = agenda.filter((t) => !t.done),
    done = agenda.filter((t) => t.done);
  const visible = [...remaining, ...done].slice(0, wide ? 6 : 3);
  const schedule = !hidden.includes("plan") && (
    <View style={{ gap: 4 }}>
      <View style={{ ...row, justifyContent: "space-between" }}>
        <Label size={19} weight={2}>
          {zh ? "今日计划" : "Today’s plan"}
        </Label>
        <Tap
          label={zh ? "查看全部" : "See all"}
          action={props.all}
          style={{ ...row, gap: 3 }}
        >
          <Label color={p.accent} size={13}>
            {zh ? "查看全部" : "See all"}
          </Label>
          <ChevronRight size={15} color={p.accent} />
        </Tap>
      </View>
      {!!props.overdue && (
        <Tap
          label={zh ? "逾期" : "Overdue"}
          action={props.late}
          style={{ ...row, gap: 8 }}
        >
          <Flag color={p.warn} size={17} />
          <Label color={p.warn}>
            {props.overdue + (zh ? " 个逾期" : " overdue")}
          </Label>
        </Tap>
      )}
      <Timeline
        tasks={visible}
        today={props.today}
        minute={minute}
        workspaces={workspaces}
        name={props.name}
        toggle={props.toggle}
        edit={props.edit}
      >
        <View style={{ alignItems: "center", padding: 14 }}>
          <Label color={p.sub}>
            {zh ? "今天还没有任务" : "Nothing planned for today"}
          </Label>
          <Tap
            label={zh ? "创建任务" : "Create task"}
            action={() => props.edit()}
            style={{ ...row, gap: 5 }}
          >
            <Plus size={18} color={p.accent} />
            <Label color={p.accent}>{zh ? "创建任务" : "Create task"}</Label>
          </Tap>
        </View>
      </Timeline>
    </View>
  );
  const suggestion = !hidden.includes("insights") && (
    <Surface style={{ padding: 18, gap: 12 }}>
      <View style={{ ...row, gap: 9 }}>
        <Logo size={32} />
        <Label size={16} weight={2}>
          {zh ? "智能建议" : "Smart suggestion"}
        </Label>
      </View>
      {candidate ? (
        <>
          <Label size={20} weight={2}>
            {props.name(candidate)}
          </Label>
          <View style={{ ...row, gap: 6 }}>
            <Clock3 size={15} color={p.sub} />
            <Label size={13} color={p.sub}>
              {candidate.minutes +
                (zh ? " 分钟 · 空闲 " : " min · ") +
                gap.free +
                (zh ? " 分钟" : " min free")}
            </Label>
          </View>
          {why && (
            <Label weight={0} color={p.sub}>
              {zh
                ? "适合下个时段之前的空闲时间。截止日期早和高优先级任务优先。"
                : "This fits before the next block. Earlier deadlines and high priorities come first."}
            </Label>
          )}
          <View style={{ ...row, flexWrap: "wrap", gap: 14 }}>
            <Tap
              label={zh ? "开始专注" : "Start suggested focus"}
              action={() => props.focus(candidate)}
              style={{
                ...row,
                backgroundColor: p.selected,
                paddingHorizontal: 15,
                borderRadius: 22,
                gap: 7,
              }}
            >
              <Timer size={16} color={p.selectedText} />
              <Label size={13} color={p.selectedText}>
                {zh ? "专注" : "Focus"}
              </Label>
            </Tap>
            <Tap label={zh ? "为什么？" : "Why?"} action={() => explain(!why)}>
              <Label size={13} color={p.accent}>
                {zh ? "为什么？" : "Why?"}
              </Label>
            </Tap>
            <Tap
              label={zh ? "忽略" : "Dismiss"}
              action={() => props.dismiss(candidate)}
            >
              <Label size={13} color={p.sub}>
                {zh ? "忽略" : "Dismiss"}
              </Label>
            </Tap>
          </View>
        </>
      ) : (
        <>
          <Label color={p.sub} weight={0}>
            {zh
              ? "当前空档没有合适的任务。可使用助手调整今天的安排。"
              : "No open task fits this gap. Review the rest of your day in Assistant."}
          </Label>
          <Tap
            label={zh ? "打开助手" : "Open Assistant"}
            action={props.assistant}
            style={{ ...row, alignSelf: "flex-start", gap: 8 }}
          >
            <Label color={p.accent}>{zh ? "打开助手" : "Open Assistant"}</Label>
            <ArrowRight color={p.accent} size={16} />
          </Tap>
        </>
      )}
    </Surface>
  );
  const actions = (
    <View style={{ ...row, gap: 10 }}>
      {[Timer, StickyNote].map((I, i) => {
        if (!i && hidden.includes("focus")) return null;
        const title = i
          ? zh
            ? "新增笔记"
            : "Add note"
          : zh
            ? "开始专注"
            : "Start focus";
        return (
          <Tap
            key={i}
            label={title}
            action={i ? props.note : () => props.focus()}
            style={{
              ...row,
              ...fill,
              borderRadius: 18,
              backgroundColor: p.card,
              borderColor: p.line,
              borderWidth: 1,
              minHeight: 59,
              gap: 8,
              boxShadow: lifts(p).tile,
            }}
          >
            <I size={18} color={p.accent} />
            <Label size={13}>{title}</Label>
            {desktop && <ArrowUpRight color={p.sub} size={14} />}
          </Tap>
        );
      })}
    </View>
  );
  return (
    <>
      <View style={{ ...row, justifyContent: "space-between", gap: 6 }}>
        <View style={{ gap: 4, ...fill }}>
          {hidden.includes("calendar") ? (
            <Label size={small ? 12 : 14} color={p.sub}>
              {props.date} · {clock(minute)}
            </Label>
          ) : (
            <Tap
              label={
                (zh ? "打开日历" : "Open calendar") +
                " · " +
                props.date +
                " · " +
                clock(minute)
              }
              action={props.calendar}
              style={{
                ...row,
                gap: 6,
                justifyContent: "flex-start",
                alignSelf: "flex-start",
                marginVertical: -7,
              }}
            >
              <CalendarDays size={16} color={p.accent} />
              <Label
                style={{ flexShrink: 1 }}
                size={small ? 12 : 14}
                color={p.sub}
              >
                {props.date} · {clock(minute)}
              </Label>
            </Tap>
          )}
          <View style={{ ...row, gap: 8 }}>
            <Label
              style={{ flexShrink: 1 }}
              size={desktop ? 35 : small ? 21 : width < 400 ? 26 : 28}
              weight={2}
            >
              {greeting}
            </Label>
            {width >= 380 &&
              (width > 440 || (data.studio?.scale ?? 1) === 1) && (
                <Light size={23} color={Light === Moon ? p.accent : p.amber} />
              )}
          </View>
        </View>
        {!wide && data.demo && <Guest manage={props.manage} />}
      </View>
      {desktop ? (
        <View style={{ flexDirection: "row", gap: 26 }}>
          <View style={{ flex: 1.43, gap: 17 }}>
            <Landscape data={data} agenda={agenda} plan={props.plan} desktop />
            {schedule}
          </View>
          <View style={{ flex: 1, gap: 23 }}>
            {work}
            {suggestion}
            {actions}
          </View>
        </View>
      ) : (
        <>
          <Landscape
            data={data}
            agenda={agenda}
            plan={props.plan}
            desktop={false}
          />
          {work}
          {schedule}
          {suggestion}
          {actions}
        </>
      )}
    </>
  );
}
