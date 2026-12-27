import { useEffect, useState } from "react";
import { AccessibilityInfo, Linking, Pressable } from "react-native";
import Svg, {
  Defs,
  Path,
  RadialGradient,
  Stop,
  Circle,
} from "react-native-svg";
const article = "https://adambaskerville.github.io/posts/SphereSampling/";
// Equal-area latitude bands and a golden-angle step avoid clusters at the poles.
const goldenAngle = Math.PI * (3 - Math.sqrt(5));
const count = 4800;
const dots = Array.from({ length: count }, (_, i) => {
  const y = 1 - (2 * (i + 0.5)) / count;
  const r = Math.sqrt(1 - y * y);
  return {
    x: Math.cos(i * goldenAngle) * r,
    y,
    z: Math.sin(i * goldenAngle) * r,
    dust: i % 9 === 0 ? 1 + Math.random() ** 3 * 0.49 : 1,
  };
});
const palette = [
  "#8383ff",
  "#9974ff",
  "#b16aff",
  "#d176ff",
  "#ee79e6",
  "#ff87b1",
  "#ffafa0",
];
// Batch dots by color and depth so React only updates 14 paths per frame.
function project(time: number, compact: boolean) {
  const paths = Array<string>(palette.length * 2).fill("");
  const a = time * 0.45,
    c = Math.cos(a),
    s = Math.sin(a);
  for (let i = 0; i < dots.length; i += compact ? 4 : 1) {
    const { x, y, z, dust } = dots[i];
    const u = x * c - z * s,
      depth = z * c + x * s;
    const wave =
      Math.sin(3 * u + 2 * depth + time) +
      Math.cos(4 * y - 2 * depth + time * 0.7) +
      Math.sin(4 * depth + 3 * y);
    const radius =
      103 *
      dust *
      (1 + 0.065 * wave + 0.023 * Math.sin(10 * y + 4 * u + wave * 2 + time));
    const color = Math.max(
      0,
      Math.min(6, Math.floor(3.5 + 2.7 * u - 2.4 * y + 0.66 * wave)),
    );
    const layer = depth < 0 || dust > 1 ? 0 : palette.length;
    paths[layer + color] +=
      "M" +
      (150 + u * radius).toFixed(1) +
      " " +
      (150 + y * radius + 5 * wave).toFixed(1) +
      "h0.1";
  }
  return paths;
}
export function Orb({ busy, compact }: { busy: boolean; compact: boolean }) {
  const [time, tick] = useState(0);
  const [reduce, setReduce] = useState(true);
  useEffect(() => {
    AccessibilityInfo.isReduceMotionEnabled().then(setReduce);
    const subscription = AccessibilityInfo.addEventListener(
      "reduceMotionChanged",
      setReduce,
    );
    return () => subscription.remove();
  }, []);
  useEffect(() => {
    if (reduce) return;
    let frame = 0,
      last = 0;
    function draw(now: number) {
      if (now - last >= 48) {
        tick((t) => t + (busy ? 0.098 : 0.025));
        last = now;
      }
      frame = requestAnimationFrame(draw);
    }
    frame = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(frame);
  }, [reduce, busy]);
  const size = compact ? 86 : 280;
  return (
    <Pressable
      accessibilityRole="link"
      accessibilityLabel="Read the Fibonacci sphere article"
      onPress={() => Linking.openURL(article)}
      style={{ alignSelf: "center", width: size, height: size }}
    >
      <Svg width={size} height={size} viewBox="0 0 300 300">
        <Defs>
          <RadialGradient id="halo">
            <Stop offset="0" stopColor="#7743e5" stopOpacity={0.38} />
            <Stop offset="1" stopColor="#914bff" stopOpacity={0} />
          </RadialGradient>
        </Defs>
        <Circle cx={150} cy={150} r={150} fill="url(#halo)" />
        {project(time, compact).map((d, i) =>
          d ? (
            <Path
              key={i}
              d={d}
              fill="none"
              stroke={palette[i % palette.length]}
              strokeLinecap="round"
              strokeWidth={compact ? 3 : 1.65}
              opacity={i < palette.length ? 0.3 : 0.86}
            />
          ) : null,
        )}
      </Svg>
    </Pressable>
  );
}
