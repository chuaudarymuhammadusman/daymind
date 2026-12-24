import React, { useContext, useEffect, useRef, useState } from "react";
import {
  Animated,
  Image,
  AppState,
  Easing,
  Platform,
  Pressable,
  View,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { MotionEnabled } from "./Motion";
import { useSkin } from "./Aurora";

const source = require("../assets/glass-star.png");
export const Logo = React.memo(function Logo({ size }: { size: number }) {
  return (
    <Image
      accessible={false}
      testID="starfish"
      source={source}
      fadeDuration={0}
      resizeMode="contain"
      style={{ width: size, height: size }}
    />
  );
});
const driver = Platform.OS !== "web";
const ease = Easing.inOut(Easing.sin);
function animate(v: Animated.Value, toValue: number, duration: number) {
  return Animated.timing(v, {
    toValue,
    duration,
    easing: ease,
    isInteraction: false,
    useNativeDriver: driver,
  });
}
export const Star = React.memo(function Star({
  size = 39,
  turn = 0,
  still = false,
}: {
  size?: number;
  turn?: number;
  still?: boolean;
}) {
  const unit = size / 39;
  const { zh } = useSkin();
  const [taps, tap] = useState(0);
  const request = turn + taps;
  const gaze = useRef(new Animated.Value(0)).current;
  const [awake, setAwake] = useState(true);
  const motion = useContext(MotionEnabled) && !still && awake;
  const pulse = useRef(new Animated.Value(0)).current;
  const spin = useRef(new Animated.Value(0)).current;
  const blink = useRef(new Animated.Value(0)).current;
  const last = useRef(turn);
  useEffect(() => {
    const visible = () =>
      setAwake(
        Platform.OS === "web"
          ? !document.hidden
          : AppState.currentState === "active",
      );
    visible();
    const sub = AppState.addEventListener("change", visible);
    if (!driver) document.addEventListener("visibilitychange", visible);
    return () => {
      sub.remove();
      if (!driver) document.removeEventListener("visibilitychange", visible);
    };
  }, []);
  useEffect(() => {
    if (!motion) {
      pulse.setValue(0);
      blink.setValue(0);
      gaze.setValue(0);
      return;
    }
    const breath = Animated.loop(
      Animated.sequence([
        animate(pulse, 1, 950),
        animate(pulse, 0, 1050),
        animate(pulse, 0.65, 610),
        animate(pulse, 0, 720),
      ]),
    );
    const eyes = Animated.loop(
      Animated.sequence([
        Animated.delay(3300),
        animate(blink, 1, 58),
        Animated.delay(78),
        animate(blink, 0, 76),
        Animated.delay(2000),
      ]),
    );
    const glance = Animated.loop(
      Animated.sequence([
        Animated.delay(950),
        animate(gaze, -1, 265),
        Animated.delay(690),
        animate(gaze, 0, 225),
        Animated.delay(1320),
        animate(gaze, 1, 270),
        Animated.delay(980),
        animate(gaze, 0, 300),
        Animated.delay(650),
      ]),
    );
    glance.start();
    breath.start();
    eyes.start();
    return () => {
      glance.stop();
      breath.stop();
      eyes.stop();
    };
  }, [motion, pulse, blink, gaze]);
  useEffect(() => {
    spin.setValue(0);
    if (!motion || last.current === request) {
      last.current = request;
      return;
    }
    last.current = request;
    const action = animate(spin, 1, 940);
    action.start();
    return () => action.stop();
  }, [request, motion, spin]);
  const yaw = spin.interpolate({
    inputRange: [0, 1],
    outputRange: ["0deg", "360deg"],
  });
  const side = spin.interpolate({
    inputRange: [0, 0.25, 0.5, 0.75, 1],
    outputRange: [0, 1, 0, 1, 0],
  });
  const back = spin.interpolate({
    inputRange: [0, 0.22, 0.25, 0.75, 0.78, 1],
    outputRange: [0, 0, 1, 1, 0, 0],
  });
  const look = gaze.interpolate({
    inputRange: [-1, 1],
    outputRange: [-unit * 1.55, unit * 1.55],
  });
  const jump = spin.interpolate({
    inputRange: [0, 0.5, 1],
    outputRange: [0, -unit * 2.2, 0],
  });
  const body = (
    <Animated.View
      testID={size === 39 ? "companion" : "starfish-hero"}
      pointerEvents="none"
      style={{
        width: size,
        height: size,
        transform: [
          {
            translateY: Animated.add(
              jump,
              Animated.multiply(pulse, -2.25 * unit),
            ),
          },
          {
            scale: pulse.interpolate({
              inputRange: [0, 1],
              outputRange: [1, 1.04],
            }),
          },
        ],
      }}
    >
      {/* A rounded side profile keeps the body visible as the face turns edge-on. */}
      <Animated.View
        style={{
          position: "absolute",
          left: size * 0.31,
          top: size * 0.111,
          width: size * 0.38,
          height: size * 0.77,
          opacity: side,
        }}
      >
        <LinearGradient
          colors={["#AFDBFA", "#E0E3F9", "#F8E7ED", "#B0BEF1"]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0.35 }}
          style={{
            flex: 1,
            borderRadius: size,
            borderColor: "#D4EEFF",
            borderWidth: unit * 0.4,
          }}
        />
      </Animated.View>
      <Animated.View
        testID="star-yaw"
        style={{
          width: size,
          height: size,
          transform: [{ perspective: size * 3 }, { rotateY: yaw }],
        }}
      >
        <Logo size={size} />
        {motion &&
          [15.55, 23.4].map((center, i) => (
            <View
              key={center}
              style={{
                position: "absolute",
                top: 17.4 * unit,
                left: (center - 1.85) * unit,
                width: 3.7 * unit,
                height: 4.95 * unit,
                borderRadius: 2 * unit,
                backgroundColor: i ? "#DADBED" : "#E0DEEB",
              }}
            >
              <Animated.View
                testID={i ? "right-eye" : "left-eye"}
                style={{
                  position: "absolute",
                  top: 0.52 * unit,
                  left: 0.65 * unit,
                  width: 2.4 * unit,
                  height: 3.8 * unit,
                  opacity: Animated.subtract(1, back),
                  transform: [
                    { translateX: look },
                    {
                      scaleY: blink.interpolate({
                        inputRange: [0, 1],
                        outputRange: [1, 0.09],
                      }),
                    },
                  ],
                }}
              >
                <LinearGradient
                  colors={["#465A99", "#142950", "#254275"]}
                  style={{ flex: 1, borderRadius: 1.6 * unit }}
                >
                  <View
                    style={{
                      position: "absolute",
                      left: 0.32 * unit,
                      top: 0.35 * unit,
                      width: 0.65 * unit,
                      height: 0.93 * unit,
                      borderRadius: unit,
                      backgroundColor: "#D6E6FF",
                    }}
                  />
                </LinearGradient>
              </Animated.View>
            </View>
          ))}
      </Animated.View>
    </Animated.View>
  );
  if (size === 39 || !motion) return body;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={zh ? "让海星转身" : "Turn Starfish"}
      onPress={() => tap((n) => n + 1)}
    >
      {body}
    </Pressable>
  );
});
