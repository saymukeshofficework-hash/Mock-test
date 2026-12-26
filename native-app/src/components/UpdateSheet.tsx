import React from "react";
import { Image, Linking, Modal, Platform, Pressable, ScrollView, useWindowDimensions, View } from "react-native";
import { usePathname } from "expo-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { X } from "@/components/icons";
import { Button, Txt } from "@/components/ui";
import { useT } from "@/lib/i18n";
import { space } from "@/lib/theme";
import { checkUpdate, dismissUpdate } from "@/services/appUpdate";

const PKG = "in.tettesthub.app";
const INK = "#111111", GREY = "#6E6E73"; // always a white window, like the "what's new" picture, in dark mode too

const openStore = () =>
  Linking.openURL(Platform.OS === "android" ? `market://details?id=${PKG}` : `https://play.google.com/store/apps/details?id=${PKG}`)
    .catch(() => Linking.openURL(`https://play.google.com/store/apps/details?id=${PKG}`).catch(() => undefined));

/** Small "what's new" window when Google Play has a newer version: ✕ on top, Update button at the bottom. */
export function UpdateSheet() {
  const { p } = useT();
  const { height } = useWindowDimensions();
  const qc = useQueryClient();
  const onHome = usePathname() === "/"; // never over a running test
  const q = useQuery({ queryKey: ["app-update"], queryFn: checkUpdate, staleTime: 6 * 60 * 60 * 1000, retry: false });
  const u = q.data;
  if (!u) return null;
  const close = () => { void dismissUpdate(u.versionCode); qc.setQueryData(["app-update"], null); };
  return (
    <Modal visible={onHome} transparent animationType="fade" onRequestClose={close} statusBarTranslucent navigationBarTranslucent>
      <View style={{ flex: 1, backgroundColor: "rgba(0,0,0,0.5)", alignItems: "center", justifyContent: "center", padding: space.xl }}>
        <View style={{ width: "100%", maxWidth: 340, maxHeight: height * 0.6, backgroundColor: "#fff", borderRadius: 20, overflow: "hidden" }}>
          <View style={{ flexDirection: "row", alignItems: "center", gap: space.md, padding: space.lg, paddingBottom: space.sm }}>
            <Image source={require("../../assets/icon.png")} style={{ width: 46, height: 46, borderRadius: 11 }} accessibilityIgnoresInvertColors />
            <View style={{ flex: 1 }}>
              <Txt w="bold" size={16} color={INK}>{p({ hi: "नया अपडेट", en: "New update" })}</Txt>
              <Txt size={12} color={GREY}>{`TETTESTHUB ${u.version}`}</Txt>
            </View>
            <Pressable onPress={close} accessibilityRole="button" accessibilityLabel={p({ hi: "बंद करें", en: "Close" })} hitSlop={10}
              style={({ pressed }) => ({ width: 34, height: 34, borderRadius: 17, backgroundColor: "#F0F0F3", alignItems: "center", justifyContent: "center", opacity: pressed ? 0.7 : 1 })}>
              <X color={INK} size={18} />
            </Pressable>
          </View>
          <ScrollView style={{ flexGrow: 0, flexShrink: 1 }} contentContainerStyle={{ paddingHorizontal: space.lg, paddingBottom: space.sm, gap: space.sm }}>
            {u.intro ? <Txt size={13} color={INK}>{p(u.intro)}</Txt> : null}
            {u.sections.map((s, i) => (
              <View key={i}>
                <Txt w="bold" size={14} color={INK}>{p(s.title)}</Txt>
                {s.items.map((it, k) => (
                  <View key={k} style={{ flexDirection: "row", gap: 6 }}>
                    <Txt size={13} color={INK}>•</Txt>
                    <Txt size={13} color={INK} style={{ flex: 1 }}>{p(it)}</Txt>
                  </View>
                ))}
              </View>
            ))}
          </ScrollView>
          <View style={{ padding: space.lg, paddingTop: space.sm }}>
            <Button title={p({ hi: "अपडेट करें", en: "Update" })} onPress={() => void openStore()} />
          </View>
        </View>
      </View>
    </Modal>
  );
}
