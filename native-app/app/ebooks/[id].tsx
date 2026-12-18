import React, { useState } from "react";
import { Alert, Image, Linking, View, useWindowDimensions } from "react-native";
import { useLocalSearchParams } from "expo-router";
import { useQuery } from "@tanstack/react-query";
import { Lock } from "@/components/icons";
import { BackHeader } from "@/components/BackHeader";
import { Button, Card, ErrorState, Screen, Skeleton, Txt } from "@/components/ui";
import { useT } from "@/lib/i18n";
import { radius, space, useColors } from "@/lib/theme";
import { ebookById, ebookSamples } from "@/data/ebooks";
import { useCtx } from "@/store/auth";
import { ebookDownloadUrl, getSeriesToken } from "@/services/hub";
import { PAY_BUTTON, UNLOCK_BUTTON, UNLOCK_TITLE, openUnlockWhatsApp, runUnlock } from "@/lib/unlock";

export default function EbookScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const book = ebookById(String(id));
  const { p, t } = useT();
  const c = useColors();
  const ctx = useCtx();
  const { width } = useWindowDimensions();
  const [busy, setBusy] = useState(false);
  // Owned on this account? (bought on the website or unlocked by customer care)
  const owned = useQuery({
    queryKey: ["ebook-owned", ctx?.userId, book?.product],
    enabled: !!ctx && !!book,
    queryFn: async () => !!(await getSeriesToken(ctx!.userId, ctx!.accessToken, book!.product)),
  });
  if (!book) return <Screen><BackHeader title="E-books" /><ErrorState message={t("notFound")} /></Screen>;
  const title = p(book.title);

  const openPdf = async () => {
    if (!ctx || busy) return;
    setBusy(true);
    try {
      const r = await ebookDownloadUrl(ctx.userId, ctx.accessToken, book.product);
      if (r?.url) await Linking.openURL(r.url);
      else if (!r) owned.refetch();
      else Alert.alert(r.error === "limit" ? p({ hi: "डाउनलोड सीमा पूरी हो गई। WhatsApp पर मदद लें।", en: "Download limit reached. Get help on WhatsApp." }) : t("loadError"));
    } catch {
      Alert.alert(t("needInternet"));
    } finally {
      setBusy(false);
    }
  };

  const imgW = width - space.lg * 2;
  return (
    <Screen>
      <BackHeader title={title} subtitle={`${book.pages} ${p({ hi: "पेज PDF", en: "page PDF" })}`} />
      <View style={{ padding: space.lg, gap: space.md }}>
        <Card style={{ flexDirection: "row", alignItems: "center", gap: space.md }}>
          <View style={{ width: 52, height: 66, borderRadius: radius.sm, backgroundColor: "#BE185D", alignItems: "center", justifyContent: "center" }}>
            <Txt size={26}>{book.emoji}</Txt>
          </View>
          <View style={{ flex: 1 }}>
            <Txt w="bold" size={16}>{title}</Txt>
            <Txt size={13} muted>{p(book.sub)}</Txt>
          </View>
        </Card>

        {owned.isLoading ? <Skeleton height={56} /> : owned.data ? (
          <Button title={p({ hi: "📥 PDF डाउनलोड करें", en: "📥 Download PDF" })} loading={busy} onPress={() => void openPdf()} />
        ) : (
          <Card style={{ gap: space.sm, alignItems: "center" }}>
            <Lock color={c.muted} size={24} />
            <Txt w="semibold" center>{UNLOCK_TITLE}</Txt>
            <Button title={PAY_BUTTON} onPress={() => void runUnlock(book.product, title).then((ok) => { if (ok) void owned.refetch(); })} style={{ alignSelf: "stretch" }} />
            <Button title={UNLOCK_BUTTON} onPress={() => openUnlockWhatsApp(title)} style={{ alignSelf: "stretch", backgroundColor: "#25D366" }} />
          </Card>
        )}

        <Txt w="bold" size={16} style={{ marginTop: space.sm }}>{p({ hi: "सैंपल पेज", en: "Sample pages" })}</Txt>
        {ebookSamples(book).map((u) => (
          <Image key={u} source={{ uri: u }} resizeMode="contain" accessibilityLabel={p({ hi: "सैंपल पेज", en: "Sample page" })}
            style={{ width: imgW, height: imgW * 1.414, borderRadius: radius.md, backgroundColor: c.card, borderWidth: 1, borderColor: c.border }} />
        ))}
      </View>
    </Screen>
  );
}
