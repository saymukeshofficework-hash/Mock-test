import React from "react";
import { View } from "react-native";
import { router } from "expo-router";
import { ChevronRight } from "@/components/icons";
import { BackHeader } from "@/components/BackHeader";
import { Card, Screen, Txt } from "@/components/ui";
import { useT } from "@/lib/i18n";
import { radius, space, useColors } from "@/lib/theme";
import { EBOOKS } from "@/data/ebooks";

// "E-books / PDF Notes" like the website section. No price or buy words in the app.
export default function EbooksScreen() {
  const { p } = useT();
  const c = useColors();
  return (
    <Screen>
      <BackHeader title="E-books / PDF Notes" subtitle="TET TEST HUB की डिजिटल अध्ययन सामग्री / Digital Study Materials" />
      <View style={{ padding: space.lg, gap: space.md }}>
        {EBOOKS.map((b) => (
          <Card key={b.id} onPress={() => router.push({ pathname: "/ebooks/[id]", params: { id: b.id } })} accessibilityLabel={p(b.title)}
            style={{ flexDirection: "row", alignItems: "center", gap: space.md, padding: space.md }}>
            <View style={{ width: 52, height: 66, borderRadius: radius.sm, backgroundColor: "#BE185D", alignItems: "center", justifyContent: "center" }}>
              <Txt size={26}>{b.emoji}</Txt>
            </View>
            <View style={{ flex: 1, gap: 2 }}>
              <Txt w="bold" size={15}>{p(b.title)}</Txt>
              <Txt size={12} muted>{`${p(b.sub)} · ${b.pages} ${p({ hi: "पेज PDF", en: "page PDF" })}`}</Txt>
              <Txt size={13} w="semibold" color={c.accent} style={{ marginTop: 4 }}>{p({ hi: "सैंपल पेज देखें", en: "View sample pages" })} →</Txt>
            </View>
            <ChevronRight color={c.muted} size={18} />
          </Card>
        ))}
      </View>
    </Screen>
  );
}
