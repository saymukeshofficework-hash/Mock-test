import React, { memo, useCallback, useEffect, useRef, useState } from "react";
import { ActivityIndicator, FlatList, Image, Pressable, ScrollView, View, useWindowDimensions, type ViewToken } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useLocalSearchParams } from "expo-router";
import { useQuery } from "@tanstack/react-query";
import { BackHeader } from "@/components/BackHeader";
import { ErrorState, Loading, Screen, Txt } from "@/components/ui";
import { useT } from "@/lib/i18n";
import { useColors } from "@/lib/theme";
import { ebookById, type Ebook } from "@/data/ebooks";
import { useCtx } from "@/store/auth";
import { appOpen } from "@/services/hub";
import { freshAccessToken, type Ctx } from "@/services/tests";

// Read-only book: page images from the server, a few at a time. No file, no download, no share.
const CHUNK = 6; // pages per call, same as the Edge Function app-open
const RATIO = 842 / 595; // A4
const ZOOMS = [1, 1.5, 2];
const GAP = 8;

export default function EbookScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const book = ebookById(String(id));
  const { t } = useT();
  const ctx = useCtx();
  const [start, setStart] = useState<number | null>(null);
  const placeKey = `ebook-page-${ctx?.userId}-${book?.id}`;
  useEffect(() => {
    // open at the page where the student stopped last time
    AsyncStorage.getItem(placeKey).then((v) => setStart(Number(v) || 1), () => setStart(1));
  }, [placeKey]);
  if (!book) return <Screen><BackHeader title="E-books" /><ErrorState message={t("notFound")} /></Screen>;
  if (!ctx || start === null) return <Screen><BackHeader title="E-books" /><Loading /></Screen>;
  return <Reader book={book} ctx={ctx} start={Math.min(start, book.pages)} placeKey={placeKey} />;
}

function Reader({ book, ctx, start, placeKey }: { book: Ebook; ctx: Ctx; start: number; placeKey: string }) {
  const { p } = useT();
  const c = useColors();
  const { width } = useWindowDimensions();
  const [zoom, setZoom] = useState(0);
  const [page, setPage] = useState(start);
  const list = useRef<FlatList<number>>(null);
  const w = Math.round(width * ZOOMS[zoom]!);
  const h = Math.round(w * RATIO) + GAP;

  const onView = useRef(({ viewableItems }: { viewableItems: ViewToken<number>[] }) => {
    const n = viewableItems[0]?.item;
    if (!n) return;
    setPage(n);
    void AsyncStorage.setItem(placeKey, String(n)).catch(() => undefined);
  }).current;

  const changeZoom = (d: number) => {
    const z = Math.max(0, Math.min(ZOOMS.length - 1, zoom + d));
    if (z === zoom) return;
    const keep = page;
    setZoom(z);
    // the pages change height, so go back to the page being read
    requestAnimationFrame(() => list.current?.scrollToOffset({ offset: (keep - 1) * (Math.round(Math.round(width * ZOOMS[z]!) * RATIO) + GAP), animated: false }));
  };
  const renderItem = useCallback(({ item }: { item: number }) => <Page book={book} ctx={ctx} n={item} w={w} h={h} />, [book, ctx, w, h]);
  const zoomBtn = (label: string, d: number, name: string, off: boolean) => (
    <Pressable onPress={() => changeZoom(d)} disabled={off} accessibilityRole="button" accessibilityLabel={name} hitSlop={6}
      style={{ width: 40, height: 40, borderRadius: 20, alignItems: "center", justifyContent: "center", backgroundColor: "rgba(255,255,255,0.18)", opacity: off ? 0.4 : 1 }}>
      <Txt w="bold" size={20} color="#fff">{label}</Txt>
    </Pressable>
  );

  return (
    <Screen scroll={false}>
      <BackHeader title={p(book.title)} subtitle={`${p({ hi: "पेज", en: "Page" })} ${page} / ${book.pages}`}
        right={
          <View style={{ flexDirection: "row", gap: 8 }}>
            {zoomBtn("−", -1, p({ hi: "छोटा करें", en: "Zoom out" }), zoom === 0)}
            {zoomBtn("+", 1, p({ hi: "बड़ा करें", en: "Zoom in" }), zoom === ZOOMS.length - 1)}
          </View>
        } />
      <ScrollView horizontal scrollEnabled={zoom > 0} bounces={false} style={{ flex: 1, backgroundColor: c.border }}>
        <FlatList
          ref={list}
          style={{ width: w }}
          data={Array.from({ length: book.pages }, (_, i) => i + 1)}
          keyExtractor={(n) => String(n)}
          getItemLayout={(_, i) => ({ length: h, offset: h * i, index: i })}
          initialScrollIndex={start - 1}
          initialNumToRender={2}
          maxToRenderPerBatch={2}
          windowSize={5}
          onViewableItemsChanged={onView}
          viewabilityConfig={{ viewAreaCoveragePercentThreshold: 40 }}
          renderItem={renderItem}
        />
      </ScrollView>
    </Screen>
  );
}

const Page = memo(function Page({ book, ctx, n, w, h }: { book: Ebook; ctx: Ctx; n: number; w: number; h: number }) {
  const { p, t } = useT();
  const from = Math.floor((n - 1) / CHUNK) * CHUNK + 1;
  const [failed, setFailed] = useState<string | null>(null);
  const links = useQuery({
    queryKey: ["ebook-pages", ctx.userId, book.id, from],
    staleTime: Infinity, // the links are short-lived; a page that fails asks for new ones below
    gcTime: 4 * 60 * 1000,
    queryFn: async () => {
      const r = await appOpen<{ urls?: string[] }>(await freshAccessToken(ctx), { action: "book", book: book.id, from });
      if (!r.ok || !r.data?.urls) throw new Error(`http_${r.status}`);
      return r.data.urls;
    },
  });
  const uri = links.data?.[n - from];
  const bad = links.isError || (!!uri && failed === uri);
  return (
    <View style={{ width: w, height: h, paddingBottom: GAP }}>
      <View style={{ flex: 1, backgroundColor: "#fff", alignItems: "center", justifyContent: "center" }}>
        {bad && !links.isFetching ? (
          <Pressable onPress={() => void links.refetch()} accessibilityRole="button" style={{ padding: 24, alignItems: "center" }}>
            <Txt size={14} color="#334155" center>{t("loadError")}</Txt>
            <Txt w="semibold" color="#5632B5" style={{ marginTop: 8 }}>{t("retry")}</Txt>
          </Pressable>
        ) : (
          <>
            <ActivityIndicator color="#5632B5" style={{ position: "absolute" }} />
            {uri ? (
              <Image source={{ uri }} resizeMode="contain" resizeMethod="scale" fadeDuration={0} accessibilityLabel={`${p({ hi: "पेज", en: "Page" })} ${n}`}
                onError={() => setFailed(uri)} style={{ width: "100%", height: "100%" }} />
            ) : null}
          </>
        )}
      </View>
    </View>
  );
});
