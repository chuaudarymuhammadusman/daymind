import { Image, View } from "react-native";
import { SvgXml } from "react-native-svg";
import { type LandscapeId, natural } from "./appearance";
import { landscapes } from "./landscape";
import { useSkin } from "./Aurora";

// Static requires let Metro package both times of day for offline launches.
const photos = {
  4: [
    require("../assets/wallpapers/alpine-lake-day.jpg"),
    require("../assets/wallpapers/alpine-lake-night.jpg"),
  ],
  5: [
    require("../assets/wallpapers/forest-valley-day.jpg"),
    require("../assets/wallpapers/forest-valley-night.jpg"),
  ],
  6: [
    require("../assets/wallpapers/snowy-peaks-day.jpg"),
    require("../assets/wallpapers/snowy-peaks-night.jpg"),
  ],
} satisfies Record<(typeof natural)[number], [number, number]>;

export function Wallpaper({ id }: { id: LandscapeId }) {
  const { dark } = useSkin();
  const time = Number(dark);
  if (id === 3)
    return (
      <Image
        fadeDuration={0}
        source={require("../assets/alpine.png")}
        resizeMode="stretch"
        style={{ width: "100%", height: "201%", top: dark ? "-100.5%" : 0 }}
      />
    );
  if (id === 0 || id === 1 || id === 2)
    return <SvgXml xml={landscapes[id][time]} width="100%" height="100%" />;
  return (
    <View
      style={{
        position: "absolute",
        width: "100%",
        aspectRatio: 2,
        minHeight: "100%",
      }}
    >
      <Image
        source={photos[id][time]}
        fadeDuration={0}
        resizeMode="cover"
        style={{ width: "100%", height: "100%" }}
      />
    </View>
  );
}
