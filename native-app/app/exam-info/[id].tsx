import React from "react";
import { Linking, ScrollView } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { ExternalLink } from "@/components/icons";
import { BackHeader } from "@/components/BackHeader";
import { Button, Card, EmptyState, Screen, SectionTitle, Txt } from "@/components/ui";
import { useT } from "@/lib/i18n";
import { brand, space } from "@/lib/theme";
import { examById } from "@/services/exams";
import { SERIES } from "@/data/catalog";

// Play policy (15 Dec 2026): no exam dates, posts or recruitment text in the app; only pattern, official link and test series.
export default function ExamInfo() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { t, p } = useT();
  const exam = examById(String(id));
  if (!exam) return <Screen><BackHeader title={t("examDetails")} /><EmptyState message={t("notFound")} /></Screen>;
  const related = SERIES.filter((s) => s.examIds.includes(exam.id));
  return (
    <Screen scroll={false}>
      <BackHeader title={exam.shortName} subtitle={exam.organization} />
      <ScrollView contentContainerStyle={{ padding: space.lg, gap: space.md, paddingBottom: space.xl * 2 }}>
        <Txt w="bold" size={18}>{p(exam.name)}</Txt>
        {exam.pattern ? (<><SectionTitle title={t("pattern")} /><Card><Txt>{p(exam.pattern)}</Txt></Card></>) : null}
        {exam.officialUrl ? <Button title={t("officialSite")} kind="secondary" icon={<ExternalLink color={brand.navy} size={18} />} onPress={() => void Linking.openURL(exam.officialUrl!)} /> : null}
        {related.length ? (
          <>
            <SectionTitle title={t("testSeries")} />
            {related.map((s) => (
              <Card key={s.id} onPress={() => router.push({ pathname: "/series/[id]", params: { id: s.id } })}>
                <Txt w="semibold">{p(s.title)}</Txt>
                <Txt size={13} muted>{`${s.count} ${t("tests")} · ${s.questions} ${t("questions")} · ${s.minutes} ${t("minutes")}`}</Txt>
              </Card>
            ))}
          </>
        ) : null}
      </ScrollView>
    </Screen>
  );
}
