import { useState } from "react";
import { View, TextInput } from "react-native";
import { MessageCircle, Send, CalendarDays } from "lucide-react-native";
import { Label, Surface, Tap, row, useSkin, typography } from "./Aurora";
import { type Data, type Task, type Area, clock, learned } from "./domain";
import {
  respond,
  suggestions,
  nextQuestion,
  missing,
  outline,
  canUndo,
  type Chat,
  type Draft,
} from "./conversation";

const wrap = { ...row, flexWrap: "wrap", gap: 6 } as const;
function Messages({ turns }: { turns: Chat["turns"] }) {
  const { p, zh } = useSkin();
  return (
    <>
      {turns.map(({ user, reply }, i) => (
        <View key={i} style={{ gap: 10 }}>
          {!!user && (
            <View
              style={{
                alignSelf: "flex-end",
                maxWidth: "90%",
                backgroundColor: p.selected,
                borderRadius: 17,
                borderBottomRightRadius: 4,
                padding: 12,
              }}
            >
              <Label color={p.selectedText} weight={1}>
                {user}
              </Label>
            </View>
          )}
          <View style={{ alignSelf: "flex-start", gap: 4, maxWidth: "96%" }}>
            <Label color={p.accent} size={12} weight={2}>
              {zh ? "DayMind · 本机" : "DayMind · On device"}
            </Label>
            <View
              accessibilityLiveRegion="polite"
              testID={i === turns.length - 1 ? "answer" : undefined}
            >
              <Label size={15} weight={0}>
                {reply}
              </Label>
            </View>
          </View>
        </View>
      ))}
    </>
  );
}
export function ChatHistory({
  data,
  clear,
}: {
  data: Data;
  clear: () => void;
}) {
  const { p, zh } = useSkin();
  const [confirm, ask] = useState(false);
  return (
    <>
      <Label color={p.sub}>
        {zh
          ? "最近 30 轮对话保存在此设备。清除聊天会删除草稿和聊天撤销记录，已保存的任务不受影响。"
          : "The last 30 exchanges stay on this device. Clearing chat discards the draft and chat undo history. Saved tasks stay in place."}
      </Label>
      <Tap label={zh ? "清除聊天" : "Clear chat"} action={() => ask(true)}>
        <Label color={p.warn}>{zh ? "清除聊天" : "Clear chat"}</Label>
      </Tap>
      {confirm && (
        <Tap label={zh ? "确认清除" : "Confirm clear"} action={clear}>
          <Label color={p.warn}>{zh ? "确认清除" : "Confirm clear"}</Label>
        </Tap>
      )}
      <Messages turns={data.chat?.turns ?? []} />
    </>
  );
}
type Controls = {
  chip: (label: string, on: boolean, action: () => void) => React.ReactNode;
  button: (label: string, action: () => void) => React.ReactNode;
};
function routineText(v: Draft, zh: boolean) {
  const r = v.routine;
  return [
    (zh ? "作息 " : "Day ") + clock(r.wake) + "–" + clock(r.sleep),
    r.lunch >= 0 &&
      (zh ? "午餐 " : "Lunch ") +
        clock(r.lunch) +
        "–" +
        clock(r.lunch + r.meal),
    r.dinner >= 0 &&
      (zh ? "晚餐 " : "Dinner ") +
        clock(r.dinner) +
        "–" +
        clock(r.dinner + r.meal),
    r.gap + (zh ? " 分钟休息" : " min breaks"),
  ]
    .filter(Boolean)
    .join(" · ");
}
export function Conversation({
  data,
  today,
  area,
  name,
  change,
  open,
  chip,
  undo,
}: Pick<Controls, "chip"> & {
  data: Data;
  today: string;
  area: Area;
  name: (t: Task) => string;
  change: (chat: Chat) => void;
  open: (key: string) => void;
  undo: () => void;
}) {
  const { zh, p, fonts, studio } = useSkin(),
    l = (en: string, cn: string) => (zh ? cn : en);
  const [text, set] = useState("");
  const chat = data.chat,
    v = chat?.draft,
    ready = v && missing(v) === "ready";
  const turns = chat?.turns ?? [];
  const send = (s: string) => {
    change(respond(s, data, today, area, name));
    set("");
  };
  const title = l("Ask DayMind", "询问 DayMind");
  return (
    <Surface style={{ padding: studio.spacing ?? 16, gap: 12 }}>
      <View style={{ ...row, justifyContent: "space-between" }}>
        <View style={{ ...row, gap: 6 }}>
          <MessageCircle size={18} color={p.accent} />
          <Label size={16} weight={2}>
            {title}
          </Label>
        </View>
        {!!turns.length && (
          <Tap
            label={l("Chat history", "聊天记录")}
            action={() => open("chatHistory")}
          >
            <Label size={13} color={p.accent}>
              {l("History", "记录")} · {turns.length}
            </Label>
          </Tap>
        )}
      </View>
      {!turns.length ? (
        <Label color={p.sub} weight={0}>
          {l(
            "Tell me what you want to fit in. I can plan study time, check tasks or explain DayMind.",
            "告诉我想做什么。我能安排学习时间、查看任务或介绍功能。",
          )}
        </Label>
      ) : (
        <Messages turns={turns.slice(-1)} />
      )}
      {v && (
        <View
          style={{
            borderLeftWidth: 3,
            borderColor: p.accent,
            paddingLeft: 10,
            gap: 4,
          }}
        >
          <Label weight={2}>{v.title || l("New plan", "新计划")}</Label>
          <Label size={13} color={p.sub}>
            {[
              v.day,
              v.from !== undefined &&
                v.to !== undefined &&
                clock(v.from) + "–" + clock(v.to),
              v.minutes && v.minutes + l(" min", " 分钟"),
              v.due &&
                l("Due ", "截止 ") +
                  v.due +
                  (v.by != null ? " " + clock(v.by) : ""),
            ]
              .filter(Boolean)
              .join(" · ") || l("Draft only", "仅草稿")}
          </Label>
          {["constraints", "ready"].includes(missing(v)) && (
            <Label size={13} color={p.sub}>
              {routineText(v, zh)}
            </Label>
          )}
          {ready && (
            <Tap
              label={l("Preview schedule", "预览计划")}
              action={() => open("chatPlan")}
              style={{
                ...row,
                gap: 7,
                backgroundColor: p.button,
                borderRadius: 22,
                marginTop: 6,
              }}
            >
              <CalendarDays size={17} color={p.buttonText} />
              <Label color={p.buttonText}>
                {l("Preview schedule", "预览计划")}
              </Label>
            </Tap>
          )}
        </View>
      )}
      <View style={{ ...row, gap: 8 }}>
        <TextInput
          maxLength={600}
          accessibilityLabel={title}
          value={text}
          onChangeText={set}
          placeholder={
            v
              ? l("Reply or adjust the plan…", "回复或修改计划…")
              : l("Plan time to study…", "帮我安排学习时间…")
          }
          placeholderTextColor={p.sub}
          returnKeyType="send"
          onSubmitEditing={() => send(text)}
          style={{
            ...typography(fonts, studio, 16, 0),
            color: p.text,
            flex: 1,
            minWidth: 0,
            backgroundColor: p.recessed,
            borderWidth: 1,
            borderColor: p.line,
            borderRadius: 16,
            paddingHorizontal: 13,
            minHeight: 50,
          }}
        />
        <Tap
          label={l("Ask", "提问")}
          action={() => send(text)}
          style={{
            backgroundColor: p.button,
            borderRadius: 23,
            width: 46,
            height: 46,
          }}
        >
          <Send size={20} color={p.buttonText} />
        </Tap>
      </View>
      <View style={wrap}>
        {suggestions(data, today).map((t) => chip(t, false, () => send(t)))}
        {v &&
          chip(l("Cancel draft", "取消草稿"), false, () =>
            send(l("Cancel", "取消")),
          )}
        {canUndo(data) &&
          chip(l("Undo last plan", "撤销上次计划"), false, undo)}
      </View>
    </Surface>
  );
}
export function ChatPlan({
  data,
  today,
  minute,
  name,
  change,
  apply,
  field,
  chip,
  button,
}: Controls & {
  data: Data;
  today: string;
  minute: number;
  name: (t: Task) => string;
  change: (draft: Draft) => void;
  apply: (slots: Task[]) => void;
  field: (
    label: string,
    value: string,
    update: (value: string) => void,
  ) => React.ReactNode;
}) {
  const { p, zh } = useSkin(),
    l = (en: string, cn: string) => (zh ? cn : en);
  const v = data.chat!.draft!;
  const result = outline(v, data, today, minute);
  const [edit, setEdit] = useState(false);
  const [input, set] = useState("");
  const [warning, warn] = useState("");
  const description = nextQuestion(v, data)[0];
  const patch = (values: Partial<Draft>) => change({ ...v, ...values });
  return (
    <>
      <Label size={18} weight={2}>
        {v.title}
      </Label>
      <Label color={p.sub}>
        {v.day} · {clock(v.from!)}–{clock(v.to!)} · {v.minutes}
        {l(" min", " 分钟")}
        {v.due
          ? l(" · Due ", " · 截止 ") +
            v.due +
            (v.by != null ? " " + clock(v.by) : "")
          : ""}
      </Label>
      <Label color={p.sub}>{routineText(v, zh)}</Label>
      {learned(data).choice === "late" && (
        <Label color={p.sub}>
          {l("Afternoon preference applied", "已应用下午偏好")}
        </Label>
      )}
      {result?.occupied.map((t) => (
        <Label key={t.id} size={13} color={p.sub}>
          {clock(t.start!)}–{clock(t.start! + t.minutes)} · {name(t)} ·{" "}
          {l("Reserved", "保留")}
        </Label>
      ))}
      {result?.error ? (
        <Label color={p.warn} weight={2}>
          {result.error}
        </Label>
      ) : (
        result?.slots.map((t, i) => (
          <Surface key={t.id} style={{ padding: 13, gap: 4 }}>
            <Label color={p.mint} weight={2}>
              {clock(t.start!)}–{clock(t.start! + t.minutes)} · {t.minutes}
              {l(" min", " 分钟")}
            </Label>
            <Label>{t.title}</Label>
            {i > 0 && (
              <Label size={13} color={p.sub}>
                {t.start! -
                  result.slots[i - 1].start! -
                  result.slots[i - 1].minutes +
                  l(" min since previous block", " 分钟间隔")}
              </Label>
            )}
          </Surface>
        ))
      )}
      <View style={wrap}>
        {chip(l("Edit plan", "编辑计划"), edit, () => setEdit(!edit))}
        {chip(l("High priority", "高优先级"), v.high, () =>
          patch({ high: !v.high }),
        )}
        {chip(l("Remind at start", "开始时提醒"), v.remind, () =>
          patch({ remind: !v.remind }),
        )}
      </View>
      {edit && (
        <>
          {field(l("Task name", "任务名称"), v.title, (title) =>
            patch({ title }),
          )}
          {field(l("Change time or duration", "调整时间或时长"), input, set)}
          <Label size={13} color={p.sub}>
            {l(
              "Try “90 min”, “14:00–18:00”, “lunch 13:00” or “10 min breaks”.",
              "例如“90分钟”、“14:00–18:00”、“午餐 13:00”或“休息10分钟”。",
            )}
          </Label>
          {chip(l("Update preview", "更新预览"), false, () => {
            const response = respond(input, data, today, v.area, name);
            if (
              !response.draft ||
              missing(response.draft) !== "ready" ||
              response.turns.at(-1)?.reply !== description
            ) {
              warn(response.turns.at(-1)!.reply);
              return;
            }
            change(response.draft);
            set("");
            warn("");
          })}
          {!!warning && <Label color={p.warn}>{warning}</Label>}
        </>
      )}
      <Label size={13} color={p.sub}>
        {l(
          "Only the new work blocks will be added. Existing plans stay put. Start reminders appear while DayMind is open.",
          "只添加新的任务时段，已有计划不变。开始提醒仅在应用打开时显示。",
        )}
      </Label>
      {!!result?.slots.length &&
        !!v.title.trim() &&
        !input.trim() &&
        button(l("Approve and save", "确认并保存"), () => apply(result.slots))}
    </>
  );
}
