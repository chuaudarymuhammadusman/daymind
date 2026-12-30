import React, { useContext, useEffect, useRef, useState } from "react";
import { Animated, Platform, View, TextInput } from "react-native";
import { Label, Tap, row, useSkin } from "./Aurora";
import { MotionEnabled } from "./Motion";
import { Star } from "./Star";

export function NameField({
  value,
  save,
}: {
  value?: string;
  save: (name: string) => void;
}) {
  const [draft, set] = useState(value ?? "");
  const { p, zh } = useSkin();
  const label = zh ? "称呼（可选）" : "Your name (optional)";
  return (
    <View style={{ gap: 4 }}>
      <Label color={p.sub} size={13}>
        {value === undefined
          ? zh
            ? "希望我怎么称呼你？"
            : "What should I call you?"
          : label}
      </Label>
      <View style={{ ...row, gap: 10 }}>
        <TextInput
          accessibilityLabel={label}
          placeholder={zh ? "仅保存在本机" : "Only on this device"}
          placeholderTextColor={p.sub}
          maxLength={32}
          value={draft}
          onChangeText={set}
          onSubmitEditing={() => save(draft.trim())}
          style={{
            flex: 1,
            minWidth: 0,
            backgroundColor: p.recessed,
            color: p.text,
            borderRadius: 14,
            paddingHorizontal: 12,
            fontSize: 16,
            minHeight: 46,
          }}
        />
        <Tap
          label={zh ? "保存称呼" : "Save name"}
          action={() => save(draft.trim())}
        >
          <Label color={p.accent}>{zh ? "保存" : "Save"}</Label>
        </Tap>
        {value === undefined && (
          <Tap label={zh ? "跳过" : "Skip"} action={() => save("")}>
            <Label color={p.sub}>{zh ? "跳过" : "Skip"}</Label>
          </Tap>
        )}
      </View>
    </View>
  );
}

export function Welcome({ name, still }: { name?: string; still?: boolean }) {
  const { zh, p } = useSkin();
  const enabled = useContext(MotionEnabled) && !still;
  const [turn, setTurn] = useState(0);
  const wave = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (!enabled) {
      wave.setValue(1);
      return;
    }
    setTurn(1);
    const greeting = Animated.timing(wave, {
      toValue: 1,
      duration: 1750,
      isInteraction: false,
      useNativeDriver: Platform.OS !== "web",
    });
    greeting.start();
    return () => greeting.stop();
  }, [enabled, wave]);
  return (
    <View style={{ alignItems: "center", gap: 4 }}>
      <View>
        <Star size={116} still={still} turn={turn} />
        {enabled && (
          <Animated.Text
            testID="wave"
            accessible={false}
            aria-hidden
            pointerEvents="none"
            style={{
              position: "absolute",
              right: -21,
              top: 48,
              fontSize: 34,
              opacity: wave.interpolate({
                inputRange: [0, 0.49, 0.56, 0.9, 1],
                outputRange: [0, 0, 1, 1, 0],
              }),
              transform: [
                {
                  rotate: wave.interpolate({
                    inputRange: [0, 0.5, 0.6, 0.7, 0.8, 0.9, 1],
                    outputRange: [
                      "0deg",
                      "0deg",
                      "24deg",
                      "-16deg",
                      "24deg",
                      "-14deg",
                      "0deg",
                    ],
                  }),
                },
              ],
            }}
          >
            👋
          </Animated.Text>
        )}
      </View>
      <Animated.View
        style={{
          opacity: enabled
            ? wave.interpolate({
                inputRange: [0, 0.56, 0.76, 1],
                outputRange: [0, 0, 1, 1],
              })
            : 1,
        }}
      >
        <Label size={23} weight={2} style={{ textAlign: "center" }}>
          {zh
            ? name
              ? "你好，" + name + "！"
              : "你好！"
            : name
              ? "Hey, " + name + "!"
              : "Hi there!"}
        </Label>
      </Animated.View>
      <Label color={p.sub} size={13}>
        {zh ? "本地规划 · 离线可用" : "Local planner · Works offline"}
      </Label>
    </View>
  );
}
