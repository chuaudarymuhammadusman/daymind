import { View, useWindowDimensions } from "react-native";
import { Check, Flag, LockKeyhole } from "lucide-react-native";
import { Label, Tap, Surface, row, fill, useSkin } from "./Aurora";
import { clock, type Task } from "./domain";
import type { ReactNode } from "react";

type TimelineActions = {
  today: string;
  minute: number;
  workspaces: string[];
  name: (task: Task) => string;
  toggle: (task: Task) => void;
  edit: (task: Task) => void;
};
export function Timeline({
  tasks,
  children,
  ...actions
}: TimelineActions & { tasks: Task[]; children?: ReactNode }) {
  const small = useWindowDimensions().width < 360;
  return (
    <Surface
      style={{
        paddingLeft: small ? 8 : 14,
        paddingRight: 7,
        paddingVertical: 2,
      }}
    >
      {tasks.length
        ? tasks.map((t, i) => (
            <Schedule
              key={t.id}
              t={t}
              {...actions}
              last={i === tasks.length - 1}
            />
          ))
        : children}
    </Surface>
  );
}
function Schedule({
  t,
  toggle,
  edit,
  name,
  workspaces,
  minute,
  today,
  last,
}: TimelineActions & {
  t: Task;
  last: boolean;
}) {
  const { p, zh } = useSkin(),
    { width, height } = useWindowDimensions(),
    rowHeight = width >= 740 || height >= 830 ? 74 : 59,
    compact = width < 360,
    c = p.areas[t.area],
    current =
      t.day === today &&
      !t.done &&
      t.start !== null &&
      t.start <= minute &&
      t.start + t.minutes > minute;
  const subtitle =
    workspaces[t.area] + "  ·  " + t.minutes + (zh ? " 分钟" : " min");
  const title = name(t);
  return (
    <View style={{ ...row, minHeight: rowHeight, gap: compact ? 4 : 8 }}>
      <View style={{ alignItems: "center", width: compact ? 47 : 53, gap: 3 }}>
        <Label
          color={current ? p.accent : p.text}
          size={t.start === null ? 11 : compact ? 12 : 14}
          weight={2}
        >
          {t.start === null ? (zh ? "待定" : "Anytime") : clock(t.start)}
        </Label>
        {t.start !== null && (
          <Label size={11} color={p.sub}>
            {clock(t.start + t.minutes)}
          </Label>
        )}
      </View>
      <View
        style={{
          alignSelf: "stretch",
          width: 12,
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <View
          style={{
            position: "absolute",
            top: 0,
            bottom: 0,
            backgroundColor: p.line,
            width: 1,
          }}
        />
        <View
          style={{
            width: 11,
            height: 11,
            borderRadius: 6,
            backgroundColor: c,
            borderWidth: 2,
            borderColor: p.card,
            boxShadow: current ? "0 0 0 3px " + p.tiles[t.area] : undefined,
          }}
        />
      </View>
      <View
        style={{
          ...fill,
          ...row,
          borderBottomWidth: last ? 0 : 1,
          borderColor: p.line,
          gap: 2,
        }}
      >
        <Tap
          label={title}
          action={() => edit(t)}
          style={{
            ...fill,
            minHeight: rowHeight,
            alignItems: "flex-start",
            paddingLeft: 3,
            paddingVertical: 7,
            gap: 5,
            borderRadius: 10,
          }}
        >
          <Label
            size={compact ? 14 : 16}
            weight={2}
            color={t.done ? p.sub : p.text}
            style={{ textDecorationLine: t.done ? "line-through" : "none" }}
          >
            {title}
          </Label>
          <View style={{ ...row, flexWrap: "wrap", gap: 6 }}>
            <Label size={12} color={p.sub} weight={0}>
              {subtitle}
            </Label>
            {t.high && (
              <Flag
                accessibilityLabel={zh ? "高优先级" : "High priority"}
                color={p.warn}
                size={13}
              />
            )}
            {t.fixed && (
              <LockKeyhole
                accessibilityLabel={zh ? "固定日程" : "Fixed event"}
                color={p.sub}
                size={13}
              />
            )}
            {current && (
              <Label size={11} color={p.mint}>
                {zh ? "进行中" : "Now"}
              </Label>
            )}
            {!!t.due && (
              <Label
                size={11}
                color={!t.done && t.due < today ? p.warn : p.sub}
              >
                {zh ? "截止 " : "Due "}
                {t.due}
              </Label>
            )}
          </View>
        </Tap>
        <Tap
          label={
            (t.done ? (zh ? "重开" : "Reopen ") : zh ? "完成" : "Complete ") +
            title
          }
          action={() => toggle(t)}
          style={{ borderRadius: 22 }}
        >
          <View
            style={{
              width: 23,
              height: 23,
              borderRadius: 12,
              backgroundColor: t.done ? p.mint : p.card,
              borderColor: t.done ? p.mint : p.sub,
              borderWidth: 1.5,
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            {t.done && <Check size={15} color={p.card} strokeWidth={3} />}
          </View>
        </Tap>
      </View>
    </View>
  );
}
