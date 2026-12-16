import React, { type ReactNode } from "react";
import { Pressable, StyleSheet, View, type StyleProp, type ViewStyle } from "react-native";
import Svg, { Circle, Defs, LinearGradient, Rect, Stop } from "react-native-svg";
import { router } from "expo-router";
import { BookOpen } from "@/components/icons";
import { Txt } from "@/components/ui";
import { brand, radius, space, useColors } from "@/lib/theme";

/**
 * Pieces that copy the look of the website tettesthub.in (white top bar with the purple logo,
 * purple gradient banner, colourful folder tiles), so the app feels like the site is open.
 */

/** Box with a diagonal colour gradient (drawn with react-native-svg, no extra package). */
export function GradientBox({ from, to, children, style, id }: { from: string; to: string; children?: ReactNode; style?: StyleProp<ViewStyle>; id: string }) {
  return (
    <View style={[{ overflow: "hidden" }, style]}>
      <Svg style={StyleSheet.absoluteFill} width="100%" height="100%" preserveAspectRatio="none">
        <Defs>
          <LinearGradient id={id} x1="0" y1="0" x2="1" y2="1">
            <Stop offset="0" stopColor={from} />
            <Stop offset="1" stopColor={to} />
          </LinearGradient>
        </Defs>
        <Rect x="0" y="0" width="100%" height="100%" fill={`url(#${id})`} />
        <Circle cx="92%" cy="18%" r="70" fill="rgba(255,255,255,0.10)" />
      </Svg>
      {children}
    </View>
  );
}

/** Website top bar: round purple logo, "TET Test Hub", and the MY ACCOUNT button. */
export function SiteTopBar({ accountLabel }: { accountLabel: string }) {
  const c = useColors();
  return (
    <View style={{ flexDirection: "row", alignItems: "center", paddingHorizontal: space.md, paddingVertical: 10, backgroundColor: c.card, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: c.border }}>
      <View style={{ width: 32, height: 32, borderRadius: 16, backgroundColor: brand.navy, alignItems: "center", justifyContent: "center", marginRight: 8 }}>
        <BookOpen color="#fff" size={17} />
      </View>
      <Txt w="bold" size={19} style={{ flex: 1 }}>TET Test Hub</Txt>
      <Pressable onPress={() => router.push("/profile")} accessibilityRole="button" accessibilityLabel={accountLabel} style={({ pressed }) => ({ borderWidth: 1, borderColor: "#D9CBED", backgroundColor: c.selectedBg, borderRadius: radius.md, paddingHorizontal: 12, paddingVertical: 6, opacity: pressed ? 0.8 : 1 })}>
        <Txt w="bold" size={14} color={c.accent}>{`${accountLabel} ▾`}</Txt>
      </Pressable>
    </View>
  );
}

/** One colourful folder tile of the website home grid (icon, title, small line, arrow). */
export function SiteTile({ emoji, title, sub, color, onPress, id }: { emoji: string; title: string; sub: string; color: string; onPress: () => void; id: string }) {
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={title} style={({ pressed }) => ({ flex: 1, margin: space.xs, opacity: pressed ? 0.85 : 1 })}>
      <GradientBox id={id} from={color} to={shade(color)} style={{ borderRadius: radius.lg, minHeight: 86, padding: space.md, flexDirection: "row", alignItems: "center", gap: 8, borderTopWidth: 4, borderTopColor: "rgba(255,255,255,0.25)" }}>
        <View style={{ width: 34, height: 34, borderRadius: 17, backgroundColor: "rgba(255,255,255,0.22)", alignItems: "center", justifyContent: "center" }}>
          <Txt size={17}>{emoji}</Txt>
        </View>
        <View style={{ flex: 1 }}>
          <Txt w="bold" size={13} color="#fff" style={{ textTransform: "uppercase", lineHeight: 17 }}>{title}</Txt>
          <Txt size={10} color="rgba(255,255,255,0.85)" style={{ lineHeight: 14 }}>{sub}</Txt>
        </View>
        <Txt w="bold" size={20} color="#fff">›</Txt>
      </GradientBox>
    </Pressable>
  );
}

/** Darker copy of a #rrggbb colour, for the end of a tile gradient. */
function shade(hex: string) {
  const n = parseInt(hex.slice(1), 16);
  const f = (v: number) => Math.round(v * 0.72).toString(16).padStart(2, "0");
  return `#${f(n >> 16)}${f((n >> 8) & 255)}${f(n & 255)}`;
}
