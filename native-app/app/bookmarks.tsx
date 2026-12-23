import React, { useState } from "react";
import { Alert, FlatList, View } from "react-native";
import { router } from "expo-router";
import { useQuery } from "@tanstack/react-query";
import { BackHeader } from "@/components/BackHeader";
import { CaItemCard } from "@/components/CaItemCard";
import { RichText } from "@/components/RichText";
import { Button, Card, Chip, EmptyState, Loading, Screen, Txt } from "@/components/ui";
import { useT } from "@/lib/i18n";
import { space } from "@/lib/theme";
import { useUid } from "@/hooks/data";
import { listBookmarks, removeBookmark } from "@/services/offline";
import { caBookmarks, toggleCaBookmark } from "@/services/currentAffairs";
import { formatDay } from "@/lib/dates";

type QB = { title?: string | { hi?: string; en?: string }; section?: string; q?: { hi?: string; en?: string } | string; options?: unknown; n?: number };

const LIST = { padding: space.lg, gap: space.md, paddingBottom: space.xl * 2 };

export default function Bookmarks() {
  const { t, p, lang } = useT();
  const uid = useUid();
  const [tab, setTab] = useState<"q" | "ca">("q");
  const qs = useQuery({ queryKey: ["q-bm", uid], enabled: !!uid, queryFn: () => listBookmarks<QB>(uid!) });
  const cas = useQuery({ queryKey: ["ca-bm", uid], enabled: !!uid, queryFn: () => caBookmarks(uid!) });
  const qText = (q: QB["q"]) => (typeof q === "string" ? q : q ? p({ hi: q.hi ?? q.en ?? "", en: q.en ?? q.hi ?? "" }) : "");
  return (
    <Screen scroll={false}>
      <BackHeader title={t("bookmarks")} />
      <View style={{ flexDirection: "row", paddingHorizontal: space.lg, paddingTop: space.md }}>
        <Chip label={`${t("questions")} (${qs.data?.length ?? 0})`} active={tab === "q"} onPress={() => setTab("q")} />
        <Chip label={`${t("caShort")} (${cas.data?.length ?? 0})`} active={tab === "ca"} onPress={() => setTab("ca")} />
      </View>
      {tab === "q" ? (
        <FlatList
          key="q"
          data={qs.data ?? []}
          keyExtractor={(b) => `${b.test_key}|${b.q_index}`}
          contentContainerStyle={LIST}
          ListEmptyComponent={qs.isLoading ? <Loading /> : <EmptyState />}
          renderItem={({ item: b }) => (
            <Card style={{ gap: 6 }}>
              <Txt size={12} muted>{`${(typeof b.data.title === "string" ? b.data.title : b.data.title ? p({ hi: b.data.title.hi ?? b.data.title.en ?? "", en: b.data.title.en ?? b.data.title.hi ?? "" }) : "") || b.test_key} · ${t("question")} ${b.data.n ?? b.q_index + 1}`}</Txt>
              <RichText value={qText(b.data.q)} />
              <View style={{ flexDirection: "row", gap: space.sm }}>
                <Button small kind="secondary" title={t("open")} onPress={() => router.push({ pathname: "/test/[key]", params: { key: b.test_key, q: String(b.q_index) } })} />
                <Button small kind="ghost" title={t("remove")} onPress={() => Alert.alert(t("remove"), t("removeBookmarkMsg"), [{ text: t("cancel"), style: "cancel" }, { text: t("remove"), style: "destructive", onPress: async () => { await removeBookmark(uid!, b.test_key, b.q_index); void qs.refetch(); } }])} />
              </View>
            </Card>
          )}
        />
      ) : (
        <FlatList
          key="ca"
          data={cas.data ?? []}
          keyExtractor={(b) => `${b.day}|${b.item.id}`}
          contentContainerStyle={LIST}
          ListEmptyComponent={cas.isLoading ? <Loading /> : <EmptyState />}
          renderItem={({ item: b }) => (
            <View style={{ gap: 4 }}>
              <Txt size={12} muted onPress={() => router.push({ pathname: "/ca/[day]", params: { day: b.day } })}>{formatDay(b.day, lang)}</Txt>
              <CaItemCard item={b.item} saved onToggle={async () => { await toggleCaBookmark(uid!, b.day, b.item); void cas.refetch(); }} />
            </View>
          )}
        />
      )}
    </Screen>
  );
}
