import React from "react";
import { Image, Linking, Modal, Platform, Pressable, ScrollView, View } from "react-native";
import { usePathname } from "expo-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import { X } from "@/components/icons";
import { Button, Txt } from "@/components/ui";
import { useT } from "@/lib/i18n";
import { space } from "@/lib/theme";
import { checkUpdate, dismissUpdate } from "@/services/appUpdate";

const PKG = "in.tettesthub.app";
const INK = "#111111", GREY = "#6E6E73"; // always a white page, like the "what's new" picture, in dark mode too

const openStore = () =>
  Linking.openURL(Platform.OS === "android" ? `market://details?id=${PKG}` : `https://play.google.com/store/apps/details?id=${PKG}`)
    .catch(() => Linking.openURL(`https://play.google.com/store/apps/details?id=${PKG}`).catch(() => undefined));

/** Full-screen "what's new" page when Google Play has a newer version: ✕ on top, Update button at the bottom. */
export function UpdateSheet() {
  const { p } = useT();
  const qc = useQueryClient();
  const onHome = usePathname() === "/"; // never over a running test
  const q = useQuery({ queryKey: ["app-update"], queryFn: checkUpdate, staleTime: 6 * 60 * 60 * 1000, retry: false });
  const u = q.data;
  if (!u) return null;
  const close = () => { void dismissUpdate(u.versionCode); qc.setQueryData(["app-update"], null); };
  return (
    <Modal visible={onHome} animationType="slide" onRequestClose={close} statusBarTranslucent navigationBarTranslucent>
      <SafeAreaProvider>
        <SafeAreaView style={{ flex: 1, backgroundColor: "#fff" }}>
          <View style={{ alignItems: "flex-end", paddingHorizontal: space.md, paddingTop: space.sm }}>
            <Pressable onPress={close} accessibilityRole="button" accessibilityLabel={p({ hi: "बंद करें", en: "Close" })} hitSlop={8}
              style={({ pressed }) => ({ width: 44, height: 44, borderRadius: 22, backgroundColor: "#F0F0F3", alignItems: "center", justifyContent: "center", opacity: pressed ? 0.7 : 1 })}>
              <X color={INK} size={22} />
            </Pressable>
          </View>
          <ScrollView contentContainerStyle={{ paddingHorizontal: space.xl, paddingBottom: space.xl, gap: space.md }}>
            <View style={{ flexDirection: "row", alignItems: "center", gap: space.lg }}>
              <Image source={require("../../assets/icon.png")} style={{ width: 72, height: 72, borderRadius: 16 }} accessibilityIgnoresInvertColors />
              <View style={{ flex: 1 }}>
                <Txt w="bold" size={21} color={INK}>{`TETTESTHUB ${u.version}`}</Txt>
                <Txt size={13} color={GREY}>{p({ hi: "नया अपडेट उपलब्ध है", en: "A new update is available" })}</Txt>
                {u.date ? <Txt size={13} color={GREY}>{p(u.date)}</Txt> : null}
              </View>
            </View>
            {u.intro ? <Txt size={15} color={INK}>{p(u.intro)}</Txt> : null}
            {u.sections.map((s, i) => (
              <View key={i} style={{ gap: 2 }}>
                <Txt w="bold" size={16} color={INK}>{p(s.title)}</Txt>
                {s.items.map((it, k) => (
                  <View key={k} style={{ flexDirection: "row", gap: 8 }}>
                    <Txt size={15} color={INK}>•</Txt>
                    <Txt size={15} color={INK} style={{ flex: 1 }}>{p(it)}</Txt>
                  </View>
                ))}
              </View>
            ))}
          </ScrollView>
          <View style={{ paddingHorizontal: space.xl, paddingVertical: space.md, borderTopWidth: 1, borderTopColor: "#E5E5EA" }}>
            <Button title={p({ hi: "अपडेट करें", en: "Update" })} onPress={() => void openStore()} />
          </View>
        </SafeAreaView>
      </SafeAreaProvider>
    </Modal>
  );
}
