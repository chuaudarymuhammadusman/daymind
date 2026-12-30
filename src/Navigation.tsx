import { ElasticScroll } from "./ElasticScroll";
import { SelectionTrack } from "./ChoiceBar";
import { Star, Logo } from "./Star";
import { LinearGradient } from "expo-linear-gradient";
import { Wallpaper } from "./Wallpaper";
import React, { useState } from "react";
import { Animated, View, useWindowDimensions } from "react-native";

import {
  Menu,
  ChevronLeft,
  Bell,
  Plus,
  Ellipsis,
  Sun,
  Moon,
  Check,
  Settings2,
  Languages,
  MonitorSmartphone,
  type LucideIcon,
} from "lucide-react-native";
import { Shell, Bubble, Lens } from "./DockMaterial";
import {
  Tap,
  Label,
  useSkin,
  row,
  fill,
  useSlide,
  useLiquidSelection,
} from "./Aurora";
import { lifts } from "./palette";
import {
  type Appearance,
  illustrated,
  natural,
  landscapeId,
  type LandscapeId,
} from "./appearance";
import type { Data } from "./domain";

type NavProps = {
  tab: number;
  labels: string[];
  icons: LucideIcon[];
  go: (n: number) => void;
};
type Options = {
  data: Data & Appearance;
  change: (v: Partial<Data & Appearance>) => void;
};
const order = [0, 1, 3, 2, 4];

function TabIcon({
  index,
  on,
  Icon,
  turn,
  still,
}: {
  index: number;
  on: boolean;
  Icon: LucideIcon;
  turn: number;
  still?: boolean;
}) {
  const lift = useSlide(on ? -2 : 0),
    { p, studio } = useSkin();
  return (
    <Animated.View
      style={{
        width: 38,
        height: 30,
        alignItems: "center",
        justifyContent: "center",
        transform: [{ translateY: lift }],
      }}
    >
      {index === 3 ? (
        <Star turn={turn} still={still} />
      ) : (
        <Icon
          size={on ? 25 : 22}
          fill={
            studio.icons === "solid"
              ? on
                ? p.selectedText
                : p.navText
              : "none"
          }
          strokeWidth={studio.icons === "outline" ? 1.6 : on ? 2.25 : 1.9}
          color={on ? p.selectedText : p.navText}
        />
      )}
    </Animated.View>
  );
}
export function Dock({
  tab,
  labels,
  go,
  icons,
  still,
}: NavProps & { still?: boolean }) {
  const [turn, spin] = useState(0);
  const { p } = useSkin(),
    { width, fontScale } = useWindowDimensions();
  const [w, measure] = useState(0);
  const cell = w / 5,
    index = order.indexOf(tab);
  const transform = useLiquidSelection(Math.max(0, index), cell);
  return (
    <>
      <LinearGradient
        pointerEvents="none"
        colors={[p.bg + "00", p.bg + "ED", p.bg]}
        locations={[0, 0.34, 1]}
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          bottom: 0,
          height: 106,
        }}
      />
      <View
        testID="dock"
        style={{
          position: "absolute",
          bottom: 8,
          alignSelf: "center",
          width: "100%",
          maxWidth: Math.min(485, width - 32),
          minHeight: 76,
          paddingHorizontal: 8,
          paddingVertical: 7,
          borderRadius: 43,
        }}
      >
        <Shell />
        <View
          onLayout={(e) => measure(e.nativeEvent.layout.width)}
          style={{ ...row, flex: 1 }}
        >
          {index >= 0 && w > 0 && (
            <Animated.View
              pointerEvents="none"
              testID="selection"
              style={{
                position: "absolute",
                top: 0,
                bottom: 0,
                left: 0,
                width: cell,
                borderRadius: 34,
                transform,
              }}
            >
              <Bubble />
            </Animated.View>
          )}
          {order.map((i) => (
            <Tap
              key={i}
              selected={tab === i}
              label={labels[i]}
              action={() => {
                if (i === 3) spin((x) => x + 1);
                go(i);
              }}
              style={{
                flex: 1,
                borderRadius: 30,
                minHeight: 62,
                paddingVertical: 4,
                gap: 3,
              }}
            >
              <TabIcon
                index={i}
                on={tab === i}
                Icon={icons[i]}
                turn={turn}
                still={still}
              />
              <Label
                weight={tab === i ? 2 : 1}
                color={tab === i ? p.selectedText : p.navText}
                size={width < 350 ? 10 : width < 380 ? 11 : 12}
                style={{ textAlign: "center" }}
              >
                {width < 370 &&
                fontScale > 1.1 &&
                i === 3 &&
                labels[i] === "Assistant"
                  ? "Assist"
                  : labels[i]}
              </Label>
            </Tap>
          ))}
        </View>
      </View>
    </>
  );
}
function ThemeSwitch({ change }: Options) {
  const { p, dark, zh } = useSkin(),
    I = dark ? Sun : Moon;
  return (
    <Tap
      label={zh ? "切换主题" : "Switch theme"}
      action={() => change({ theme: dark ? "light" : "dark" })}
      style={{ borderRadius: 22, backgroundColor: p.recessed }}
    >
      <I color={p.text} size={19} />
    </Tap>
  );
}
export function Header({
  tab,
  go,
  labels,
  data,
  change,
  wide,
  menu,
  options,
  notify,
  add,
  alert,
  manage,
}: {
  wide: boolean;
  alert: boolean;
  menu: () => void;
  options: () => void;
  notify: () => void;
  add: () => void;
  manage: () => void;
} & Options &
  Pick<NavProps, "tab" | "go" | "labels">) {
  const { p, zh } = useSkin(),
    { width } = useWindowDimensions();
  const narrow = width < 380,
    iconStyle = { borderRadius: 22 };
  const Back = tab > 4 ? ChevronLeft : Menu;
  return (
    <View
      style={{
        ...row,
        paddingHorizontal: wide ? 26 : narrow ? 9 : 14,
        paddingVertical: wide ? 16 : 9,
        gap: wide ? 9 : 2,
      }}
    >
      {!wide && (
        <Tap
          label={tab > 4 ? (zh ? "返回" : "Back") : zh ? "菜单" : "Menu"}
          action={() => (tab > 4 ? go(0) : menu())}
          style={iconStyle}
        >
          <Back size={23} color={p.text} />
        </Tap>
      )}
      <View
        style={{
          ...row,
          ...fill,
          gap: wide ? 10 : 5,
          paddingLeft: wide ? 6 : 0,
        }}
      >
        {!wide && <Logo size={narrow ? 29 : 35} />}
        <Label
          style={{ flexShrink: 1 }}
          weight={2}
          size={wide ? 22 : narrow ? 17 : 20}
        >
          {tab === 0 && !wide ? "DayMind" : labels[tab]}
        </Label>
        {wide && data.demo && <Guest manage={manage} />}
      </View>
      {(wide || width >= 485) && <ThemeSwitch data={data} change={change} />}
      <Tap
        label={zh ? "通知中心" : "Notification center"}
        action={notify}
        style={iconStyle}
      >
        <Bell size={21} color={p.text} />
        {alert && (
          <View
            style={{
              position: "absolute",
              right: 10,
              top: 8,
              backgroundColor: p.warn,
              width: 9,
              height: 9,
              borderRadius: 6,
            }}
          />
        )}
      </Tap>
      <Tap
        label={zh ? "快捷设置" : "Quick settings"}
        action={options}
        style={iconStyle}
      >
        <Ellipsis color={p.text} size={23} />
      </Tap>
      {tab <= 2 && (
        <Tap
          label={zh ? "新增任务" : "Add task"}
          action={add}
          style={{
            ...row,
            gap: 6,
            borderRadius: 22,
            backgroundColor: p.button,
            paddingHorizontal: wide ? 17 : 0,
            marginLeft: 5,
            boxShadow: lifts(p).tile,
          }}
        >
          <Lens />
          <View>
            <Plus size={22} color={p.buttonText} />
          </View>
          {wide && (
            <Label color={p.buttonText}>{zh ? "新增任务" : "Add task"}</Label>
          )}
        </Tap>
      )}
    </View>
  );
}
export function Guest({ manage }: { manage: () => void }) {
  const { zh, p } = useSkin();
  return (
    <Tap label={zh ? "示例数据" : "Demo data"} action={manage}>
      <View
        style={{
          ...row,
          gap: 6,
          borderColor: p.line,
          borderWidth: 1,
          borderRadius: 18,
          backgroundColor: p.card,
          paddingHorizontal: 10,
          paddingVertical: 6,
        }}
      >
        <View
          style={{
            backgroundColor: p.mint,
            borderRadius: 4,
            height: 6,
            width: 6,
          }}
        />
        <Label color={p.sub} size={11}>
          {zh ? "访客演示" : "Guest demo"}
        </Label>
      </View>
    </Tap>
  );
}
export function Sidebar({
  tab,
  go,
  icons,
  labels,
  data,
  change,
  options,
}: NavProps & Options & { options: () => void }) {
  const { zh, p } = useSkin(),
    compact = useWindowDimensions().width < 1000;
  const items = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
  const sidebarTransform = useLiquidSelection(
    tab + ((tab >= 5 ? 45 : 0) + (tab >= 11 ? 45 : 0)) / 48,
    48,
    true,
  );
  return (
    <View
      testID="sidebar"
      style={{
        width: compact ? 185 : 234,
        paddingHorizontal: compact ? 12 : 18,
        paddingBottom: 14,
        backgroundColor: p.card,
        borderRightWidth: 1,
        borderColor: p.line,
      }}
    >
      <View style={{ ...row, paddingLeft: 7, gap: 9, height: 86 }}>
        <Logo size={39} />
        <Label size={21} weight={2}>
          DayMind
        </Label>
      </View>
      <ElasticScroll
        style={{ flex: 1 }}
        testID="sidebar-scroll"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 12 }}
      >
        <Animated.View
          pointerEvents="none"
          style={{
            position: "absolute",
            height: 44,
            top: 2,
            left: 0,
            right: 0,
            borderRadius: 15,
            transform: sidebarTransform,
          }}
        >
          <Bubble radius={15} />
        </Animated.View>
        {items.map((i) => {
          const I = icons[i],
            c = tab === i ? p.selectedText : p.sub;
          return (
            <React.Fragment key={i}>
              {(i === 5 || i === 11) && (
                <View
                  style={{
                    height: 45,
                    paddingLeft: 13,
                    justifyContent: "center",
                  }}
                >
                  <Label
                    size={11}
                    style={{ letterSpacing: 1.45 }}
                    weight={2}
                    color={p.sub}
                  >
                    {i === 5
                      ? zh
                        ? "工具"
                        : "TOOLS"
                      : zh
                        ? "偏好"
                        : "PREFERENCES"}
                  </Label>
                </View>
              )}
              <Tap
                label={labels[i]}
                action={() => go(i)}
                selected={tab === i}
                style={{
                  ...row,
                  justifyContent: "flex-start",
                  paddingHorizontal: 14,
                  height: 48,
                  borderRadius: 16,
                  gap: 13,
                }}
              >
                {i === 3 ? (
                  <Logo size={24} />
                ) : (
                  <I
                    fill={data.studio?.icons === "solid" ? c : "none"}
                    color={c}
                    size={20}
                    strokeWidth={tab === i ? 2.4 : 1.8}
                  />
                )}
                <Label
                  weight={tab === i ? 2 : 1}
                  color={tab === i ? c : p.text}
                >
                  {labels[i]}
                </Label>
              </Tap>
            </React.Fragment>
          );
        })}
      </ElasticScroll>
      <View
        style={{
          ...row,
          paddingTop: 12,
          borderTopWidth: 1,
          borderColor: p.line,
          justifyContent: "space-between",
        }}
      >
        <ThemeSwitch data={data} change={change} />
        <Tap
          label={zh ? "切换语言" : "Switch language"}
          action={() => change({ lang: zh ? "en" : "zh" })}
          style={{ ...row, gap: 5 }}
        >
          <Languages size={18} color={p.sub} />
          <Label size={12}>{zh ? "EN" : "中文"}</Label>
        </Tap>
        <Tap label={zh ? "更多偏好" : "Preferences"} action={options}>
          <Settings2 color={p.sub} size={20} />
        </Tap>
      </View>
    </View>
  );
}
export function Preferences({
  data,
  change,
  compact = false,
}: { compact?: boolean } & Options) {
  const { p, zh } = useSkin();
  const choices = (
    title: string,
    labels: string[],
    active: number,
    pick: (index: number) => void,
  ) => (
    <View style={{ gap: 8 }}>
      <Label size={13} weight={2} color={p.sub}>
        {title}
      </Label>
      <View
        style={{
          padding: 4,
          borderRadius: 18,
          backgroundColor: p.recessed,
        }}
      >
        <SelectionTrack active={active} count={labels.length} radius={14}>
          {labels.map((s, i) => {
            const on = active === i,
              I =
                title === "Appearance" || title === "外观"
                  ? [Sun, Moon, MonitorSmartphone][i]
                  : null;
            return (
              <Tap
                label={s}
                key={i}
                action={() => pick(i)}
                selected={on}
                style={{
                  flex: 1,
                  borderRadius: 14,

                  gap: 6,
                  paddingVertical: 4,
                }}
              >
                <View style={{ ...row, gap: 4 }}>
                  {on ? (
                    <Check size={14} strokeWidth={3} color={p.selectedText} />
                  ) : I && !compact ? (
                    <I size={14} color={p.sub} />
                  ) : null}
                  <Label
                    size={13}
                    color={on ? p.selectedText : p.sub}
                    weight={on ? 2 : 1}
                  >
                    {s}
                  </Label>
                </View>
              </Tap>
            );
          })}
        </SelectionTrack>
      </View>
    </View>
  );
  const themes = ["light", "dark", "system"] as const;
  return (
    <View style={{ gap: compact ? 10 : 18 }}>
      {choices(
        zh ? "外观" : "Appearance",
        zh ? ["浅色", "深色", "系统"] : ["Light", "Dark", "System"],
        themes.indexOf(data.theme),
        (i) => change({ theme: themes[i] }),
      )}
      {choices(
        zh ? "语言" : "Language",
        ["English", "简体中文"],
        zh ? 1 : 0,
        (i) => change({ lang: i ? "zh" : "en" }),
      )}
      {!compact && (
        <>
          {choices(
            zh ? "动态效果" : "Motion",
            zh ? ["开启", "静态"] : ["Motion", "Still"],
            data.still ? 1 : 0,
            (i) => change({ still: !!i }),
          )}
          <WallpaperChoices data={data} change={change} />
        </>
      )}
    </View>
  );
}

export function WallpaperChoices({ data, change }: Options) {
  const { zh, p } = useSkin();
  const selected = landscapeId(data.landscape);
  const names = zh
    ? ["暮色", "湖畔", "夕阳", "山湖", "高山湖泊", "森林山谷", "雪峰"]
    : [
        "Dusk",
        "Lagoon",
        "Sunset",
        "Alpine",
        "Alpine Lake",
        "Forest Valley",
        "Snowy Peaks",
      ];
  const gallery = (title: string, ids: readonly LandscapeId[]) => (
    <View style={{ gap: 8 }}>
      <Label size={13} weight={2} color={p.sub}>
        {title}
      </Label>
      <View style={{ flexDirection: "row", gap: 6 }}>
        {ids.map((id) => {
          const on = id === selected;
          return (
            <Tap
              key={id}
              label={names[id]}
              selected={on}
              action={() => change({ landscape: id })}
              style={{
                flex: 1,
                padding: 3,
                paddingBottom: 6,
                borderRadius: 15,
                borderWidth: 1.5,
                borderColor: on ? p.accent : p.line,
                backgroundColor: on ? p.selected : p.recessed,
                gap: 5,
                justifyContent: "flex-start",
              }}
            >
              <View
                style={{
                  width: "100%",
                  aspectRatio: 1.85,
                  borderRadius: 10,
                  overflow: "hidden",
                }}
              >
                <Wallpaper id={id} />
                {on && (
                  <View
                    style={{
                      position: "absolute",
                      bottom: 3,
                      right: 3,
                      width: 19,
                      height: 19,
                      alignItems: "center",
                      justifyContent: "center",
                      borderRadius: 10,
                      backgroundColor: p.accent,
                    }}
                  >
                    <Check size={13} strokeWidth={3} color={p.on} />
                  </View>
                )}
              </View>
              <Label
                size={11}
                style={{ textAlign: "center" }}
                weight={on ? 2 : 1}
                color={on ? p.selectedText : p.sub}
              >
                {names[id]}
              </Label>
            </Tap>
          );
        })}
      </View>
    </View>
  );
  return (
    <>
      {" "}
      {gallery(zh ? "自然风景" : "Natural landscapes", natural)}
      {gallery(zh ? "插画" : "Illustrations", illustrated)}
    </>
  );
}
