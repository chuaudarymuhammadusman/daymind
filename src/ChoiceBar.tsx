import { useState, type ReactNode } from "react";
import { Animated, View, useWindowDimensions } from "react-native";
import { Label, Tap, row, useLiquidSelection, useSkin } from "./Aurora";
import { Bubble } from "./DockMaterial";
import { lifts } from "./palette";

export function SelectionTrack({
  count,
  active,
  children,
  stacked = false,
  radius = 24,
}: {
  count: number;
  active: number;
  children: ReactNode;
  stacked?: boolean;
  radius?: number;
}) {
  const [width, setWidth] = useState(0);
  const cell = width / count;
  const transform = useLiquidSelection(Math.max(0, active), cell);
  return (
    <View
      onLayout={(event) => setWidth(event.nativeEvent.layout.width)}
      style={{ ...row, flexWrap: stacked ? "wrap" : "nowrap" }}
    >
      {!stacked && active >= 0 && width > 0 && (
        <Animated.View
          testID="filter-selection"
          pointerEvents="none"
          style={{
            position: "absolute",
            top: 0,
            bottom: 0,
            left: 0,
            width: cell,
            transform,
          }}
        >
          <Bubble radius={radius} />
        </Animated.View>
      )}
      {children}
    </View>
  );
}
export function ChoiceBar({
  labels,
  selected,
  choose,
}: {
  labels: string[];
  selected: number;
  choose: (value: number) => void;
}) {
  const { p } = useSkin();

  const { width: screen, fontScale } = useWindowDimensions();

  const stacked = fontScale > 1.16 && screen < 480;
  return (
    <View
      style={{
        flexGrow: 1,
        flexShrink: 1,
        flexBasis: "auto",
        borderRadius: 28,
        borderWidth: 1,
        borderColor: p.line,
        backgroundColor: p.card,
        padding: 4,
        boxShadow: lifts(p).tile,
      }}
    >
      <SelectionTrack active={selected} count={labels.length} stacked={stacked}>
        {labels.map((s, i) => (
          <Tap
            key={s}
            label={s}
            selected={i === selected}
            action={() => choose(i)}
            style={{
              flexGrow: 1,
              flexBasis: stacked ? "auto" : 0,
              borderRadius: 22,
              paddingHorizontal: stacked ? 10 : 0,
              backgroundColor:
                stacked && selected === i ? p.selected : "transparent",
            }}
          >
            <Label
              color={selected === i ? p.selectedText : p.sub}
              size={screen < 365 ? 11 : 12}
              weight={i === selected ? 2 : 1}
              style={{ textAlign: "center", paddingBottom: 2 }}
            >
              {s}
            </Label>
          </Tap>
        ))}
      </SelectionTrack>
    </View>
  );
}
