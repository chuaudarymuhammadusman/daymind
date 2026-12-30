import { WallpaperChoices } from "./Navigation";
import { useState, useEffect } from "react";
import { Platform, View, TextInput } from "react-native";
import { Check } from "lucide-react-native";
import { type Studio, type Widget, type ColorKey, hex } from "./palette";
import type { Appearance } from "./appearance";
import type { Data } from "./domain";
import { Label, Surface, row, Tap, useSkin } from "./Aurora";
import { Logo } from "./Star";

const wrap = { ...row, flexWrap: "wrap", gap: 6 } as const;
const keys: ColorKey[] = ["button", "bg", "card", "accent", "text"];
const widgets: Widget[] = ["plan", "calendar", "focus", "progress", "insights"];
const tones = ["#2659D9", "#12866F", "#7357D6", "#C6396A", "#AD6107"];
const swatches = [
  ...tones,
  "#039DBF",
  "#19254D",
  "#532D52",
  "#101417",
  "#EFF3FF",
  "#FFF4DF",
  "#FFFFFF",
];
function Picker({
  label,
  value,
  pick,
}: {
  label: string;
  value: string;
  pick: (v: string) => void;
}) {
  const [input, set] = useState(value);
  useEffect(() => set(value), [value]);
  const { p, zh } = useSkin();
  const choose = (s: string) => {
    set(s);
    if (hex(s)) pick(s);
  };
  return (
    <View style={{ gap: 8 }}>
      <View style={{ ...row, gap: 9 }}>
        {Platform.OS === "web" ? (
          <input
            aria-label={label + (zh ? "取色" : " picker")}
            type="color"
            value={value}
            onChange={(e) => choose(e.target.value)}
            style={{
              width: 54,
              height: 46,
              cursor: "pointer",
              padding: 3,
              borderRadius: 10,
              border: "1px solid " + p.line,
              background: p.card,
            }}
          />
        ) : (
          <View
            style={{
              width: 42,
              height: 42,
              borderRadius: 21,
              backgroundColor: value,
              borderColor: p.line,
              borderWidth: 1,
            }}
          />
        )}
        <TextInput
          accessibilityLabel={label + " HEX"}
          value={input}
          onChangeText={choose}
          autoCapitalize="none"
          maxLength={7}
          style={{
            flex: 1,
            minHeight: 46,
            fontSize: 16,
            color: p.text,
            backgroundColor: p.recessed,
            paddingHorizontal: 14,
            borderRadius: 12,
          }}
        />
      </View>
      {!hex(input) && (
        <Label color={p.warn}>
          {zh ? "请输入如 #3466CC 的颜色" : "Use six hex digits, e.g. #3466CC"}
        </Label>
      )}
      <View style={wrap}>
        {swatches.map((c) => (
          <Tap
            key={c}
            label={label + " " + c}
            selected={value === c}
            action={() => choose(c)}
            style={{
              borderRadius: 22,
              borderWidth: 2,
              borderColor: value === c ? p.accent : p.line,
            }}
          >
            <View
              style={{
                width: 32,
                height: 32,
                borderRadius: 16,
                backgroundColor: c,
              }}
            />
          </Tap>
        ))}
      </View>
    </View>
  );
}
export function ThemeStudio({
  data,
  change,
}: {
  data: Data & Appearance;
  change: (d: Partial<Data & Appearance>) => void;
}) {
  const { p, studio: s, zh } = useSkin();
  const [target, select] = useState(0);
  const l = (en: string, cn: string) => (zh ? cn : en);
  const update = (values: Studio) => change({ studio: { ...s, ...values } });
  const group = (
    title: string,
    labels: string[],
    selected: number | boolean[],
    pick: (i: number) => void,
  ) => (
    <View style={{ gap: 7 }}>
      <Label weight={2} size={15}>
        {title}
      </Label>
      <View style={wrap}>
        {labels.map((label, i) => {
          const on = Array.isArray(selected) ? selected[i] : selected === i;
          return (
            <Tap
              key={label}
              label={label}
              selected={on}
              action={() => pick(i)}
              style={{
                ...row,
                gap: 5,
                borderRadius: 18,
                paddingHorizontal: 12,
                borderWidth: 1,
                borderColor: on ? p.accent : p.line,
                backgroundColor: on ? p.selected : p.recessed,
              }}
            >
              {on && <Check size={14} color={p.selectedText} />}
              <Label size={13} color={on ? p.selectedText : p.sub}>
                {label}
              </Label>
            </Tap>
          );
        })}
      </View>
    </View>
  );
  const labels = zh
    ? ["主色", "背景", "卡片", "强调色", "文字"]
    : ["Primary", "Background", "Card", "Accent", "Text"];
  const k = keys[target];
  const v = s.custom?.[k] ?? p[k];
  const preset = s.preset ?? "aurora";
  const hidden = s.hidden ?? [];
  const fonts = ["Manrope", "System", "Serif"] as const;
  return (
    <>
      <View style={{ padding: 12, backgroundColor: p.bg, borderRadius: 20 }}>
        <Surface style={{ ...row, gap: 12, padding: s.spacing ?? 16 }}>
          <Logo size={48} />
          <View style={{ flex: 1, gap: 4 }}>
            <Label size={18} weight={2}>
              {l("Today’s plan", "今日计划")}
            </Label>
            <Label size={13} color={p.accent}>
              {l("Live preview · Auto-saved", "实时预览 · 自动保存")}
            </Label>
            <View
              style={{
                alignSelf: "flex-start",
                backgroundColor: p.button,
                paddingHorizontal: 14,
                paddingVertical: 7,
                borderRadius: 18,
              }}
            >
              <Label size={13} color={p.buttonText}>
                {l("Focus", "专注")}
              </Label>
            </View>
          </View>
        </Surface>
      </View>
      {group(
        l("Preset", "预设"),
        zh
          ? ["极光玻璃", "简约", "午夜"]
          : ["Aurora Glass", "Minimal", "Midnight"],
        ["aurora", "minimal", "midnight"].indexOf(preset),
        (i) =>
          change({
            studio: {
              hidden: s.hidden,
              drift: s.drift,
              ...([
                {},
                {
                  preset: "minimal",
                  icons: "outline",
                  opaque: true,
                  radius: 10,
                  spacing: 12,
                  font: "System",
                },
                { preset: "midnight", radius: 30, spacing: 20 },
              ][i] as Studio),
            },
            ...(i === 2 ? { theme: "dark" as const } : {}),
          }),
      )}
      {group(
        l("Appearance", "外观"),
        zh ? ["浅色", "深色", "系统"] : ["Light", "Dark", "System"],
        ["light", "dark", "system"].indexOf(data.theme),
        (i) => change({ theme: (["light", "dark", "system"] as const)[i] }),
      )}
      {group(
        l("Accent collection", "强调色系列"),
        zh
          ? ["蓝宝石", "薄荷", "薰衣草", "玫瑰", "琥珀"]
          : ["Sapphire", "Mint", "Lavender", "Rose", "Amber"],
        tones.indexOf(s.custom?.accent ?? ""),
        (i) =>
          update({
            custom: { ...s.custom, accent: tones[i], button: tones[i] },
          }),
      )}
      {group(l("Custom colors", "自定义颜色"), labels, target, select)}
      <Picker
        key={k}
        label={labels[target]}
        value={v}
        pick={(color) => update({ custom: { ...s.custom, [k]: color } })}
      />
      <Label size={13} color={p.sub}>
        {l(
          "Shades adjust for contrast. Displayed color ",
          "色调会随对比度调整。显示颜色 ",
        ) + p[k]}
      </Label>
      {group(
        l("Typeface", "字体"),
        ["Manrope", l("System font", "系统字体"), l("Serif", "衬线")],
        fonts.indexOf(s.font ?? "Manrope"),
        (i) => update({ font: fonts[i] }),
      )}
      {group(
        l("Text size", "字号"),
        ["100%", "108%", "116%"],
        [1, 1.08, 1.16].indexOf(s.scale ?? 1),
        (i) => update({ scale: [1, 1.08, 1.16][i] }),
      )}
      {group(
        l("Weight", "字重"),
        zh ? ["标准", "加粗"] : ["Regular", "Bold"],
        Number(!!s.bold),
        (i) => update({ bold: !!i }),
      )}
      {group(
        l("Font style", "字形"),
        zh ? ["直立", "斜体"] : ["Upright", "Italic"],
        Number(!!s.italic),
        (i) => update({ italic: !!i }),
      )}
      {s.italic && (
        <Label color={p.sub} size={13}>
          {l(
            "Italic uses the system or serif typeface.",
            "斜体使用系统或衬线字体。",
          )}
        </Label>
      )}
      {group(
        l("Card corners", "卡片圆角"),
        zh ? ["小", "柔和", "圆润"] : ["Small", "Soft", "Round"],
        [10, 22, 30].indexOf(s.radius ?? 22),
        (i) => update({ radius: [10, 22, 30][i] }),
      )}
      {group(
        l("Spacing", "间距"),
        zh ? ["紧凑", "舒适", "宽松"] : ["Compact", "Comfortable", "Airy"],
        [12, 16, 20].indexOf(s.spacing ?? 16),
        (i) => update({ spacing: [12, 16, 20][i] }),
      )}
      {group(
        l("Navigation glass", "导航玻璃"),
        zh ? ["半透明", "不透明"] : ["Translucent", "Opaque"],
        Number(!!s.opaque),
        (i) => update({ opaque: !!i }),
      )}
      {group(
        l("Icons", "图标"),
        zh ? ["立体玻璃", "线框", "实心"] : ["Glass 3D", "Outline", "Solid"],
        ["glass", "outline", "solid"].indexOf(s.icons ?? "glass"),
        (i) => update({ icons: (["glass", "outline", "solid"] as const)[i] }),
      )}
      <WallpaperChoices data={data} change={change} />
      {group(
        l("Wallpaper motion", "壁纸动画"),
        zh ? ["静止", "缓动"] : ["Static", "Slow drift"],
        Number(!!s.drift),
        (i) => update({ drift: !!i }),
      )}
      <Label size={13} color={p.sub}>
        {l(
          "Still mode and device accessibility settings take priority.",
          "静态模式和系统辅助设置优先。",
        )}
      </Label>
      {group(
        l("Home widgets", "首页组件"),
        zh
          ? ["今日计划", "日历入口", "专注入口", "进度", "助手建议"]
          : [
              "Daily plan",
              "Calendar shortcut",
              "Focus shortcut",
              "Progress",
              "Assistant insights",
            ],
        widgets.map((w) => !hidden.includes(w)),
        (i) => {
          const key = widgets[i];
          update({
            hidden: hidden.includes(key)
              ? hidden.filter((x) => x !== key)
              : [...hidden, key],
          });
        },
      )}
      <Tap
        label={l("Reset appearance", "重置外观")}
        action={() => {
          change({ studio: undefined, theme: "dark", landscape: 4 });
          select(0);
        }}
        style={{ backgroundColor: p.button, borderRadius: 22 }}
      >
        <Label color={p.buttonText}>{l("Reset appearance", "重置外观")}</Label>
      </Tap>
    </>
  );
}
