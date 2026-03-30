import React from "react";
import { View, Text, StyleSheet } from "react-native";
import Svg, { Path, Circle } from "react-native-svg";

interface Segment {
  label: string;
  minutes: number;
  color: string;
}

interface PieChart24Props {
  segments: Segment[];
  size?: number;
  isDark?: boolean;
}

function polarToCartesian(cx: number, cy: number, r: number, angleDeg: number) {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) };
}

function arcPath(cx: number, cy: number, r: number, startAngle: number, endAngle: number) {
  const start = polarToCartesian(cx, cy, r, endAngle);
  const end = polarToCartesian(cx, cy, r, startAngle);
  const sweep = endAngle - startAngle;
  const largeArc = sweep > 180 ? 1 : 0;
  return `M ${cx} ${cy} L ${start.x} ${start.y} A ${r} ${r} 0 ${largeArc} 0 ${end.x} ${end.y} Z`;
}

export function PieChart24({ segments, size = 200, isDark = true }: PieChart24Props) {
  const totalDay = 1440;
  const cx = size / 2;
  const cy = size / 2;
  const r = size / 2 - 4;
  const innerR = r * 0.55;

  const usedMinutes = segments.reduce((s, seg) => s + seg.minutes, 0);
  const remainingMinutes = Math.max(0, totalDay - usedMinutes);

  const allSegments = [
    ...segments.filter((s) => s.minutes > 0),
    { label: "Other", minutes: remainingMinutes, color: isDark ? "#1E293B" : "#E2E8F0" },
  ];

  let currentAngle = 0;
  const paths: { d: string; color: string }[] = [];

  for (const seg of allSegments) {
    const sweepAngle = (seg.minutes / totalDay) * 360;
    if (sweepAngle < 0.5) {
      currentAngle += sweepAngle;
      continue;
    }
    const endAngle = currentAngle + sweepAngle;
    paths.push({ d: arcPath(cx, cy, r, currentAngle, endAngle), color: seg.color });
    currentAngle = endAngle;
  }

  const usedHours = Math.floor(usedMinutes / 60);
  const usedMins = usedMinutes % 60;
  const centerText = usedMinutes < 60
    ? `${usedMinutes}m`
    : usedMins > 0
      ? `${usedHours}h ${usedMins}m`
      : `${usedHours}h`;

  return (
    <View style={styles.container}>
      <Svg width={size} height={size}>
        {paths.map((p, i) => (
          <Path key={i} d={p.d} fill={p.color} />
        ))}
        <Circle cx={cx} cy={cy} r={innerR} fill={isDark ? "#151B2B" : "#FFFFFF"} />
      </Svg>
      <View style={[styles.centerLabel, { width: size, height: size }]}>
        <Text style={[styles.centerValue, { color: isDark ? "#FFFFFF" : "#0F172A" }]}>
          {centerText}
        </Text>
        <Text style={[styles.centerSub, { color: isDark ? "#94A3B8" : "#64748B" }]}>
          of 24h used
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    justifyContent: "center",
  },
  centerLabel: {
    position: "absolute",
    alignItems: "center",
    justifyContent: "center",
  },
  centerValue: {
    fontFamily: "Inter_700Bold",
    fontSize: 22,
  },
  centerSub: {
    fontFamily: "Inter_400Regular",
    fontSize: 11,
    marginTop: 2,
  },
});
