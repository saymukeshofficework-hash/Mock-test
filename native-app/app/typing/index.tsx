import React, { useState } from "react";
import { Pressable, View } from "react-native";
import { router } from "expo-router";
import { useQuery } from "@tanstack/react-query";
import { BackHeader } from "@/components/BackHeader";
import { ChevronRight } from "@/components/icons";
import { Button, Card, Chip, Screen, Txt } from "@/components/ui";
import { Stats } from "@/components/TypingPad";
import { useUid } from "@/hooks/data";
import { useT, type Bi } from "@/lib/i18n";
import { radius, space, useColors } from "@/lib/theme";
import { listTyping } from "@/typing/history";
import type { Difficulty, FormatId, PassageLength } from "@/typing/lib";

export const FORMATS: { id: FormatId; title: Bi; sub: Bi; tip: Bi }[] = [
  { id: "english", title: { hi: "अंग्रेज़ी", en: "English" }, sub: { hi: "अंग्रेज़ी टाइपिंग", en: "English typing" }, tip: { hi: "फ़ोन का अंग्रेज़ी कीबोर्ड चालू रखें।", en: "Keep the phone keyboard in English." } },
  { id: "hindi-unicode", title: { hi: "हिंदी (Unicode / मंगल)", en: "Hindi (Unicode / Mangal)" }, sub: { hi: "हिंदी कीबोर्ड से", en: "With a Hindi keyboard" }, tip: { hi: "फ़ोन का हिंदी कीबोर्ड चालू करें, जैसे Gboard हिंदी।", en: "Switch the phone keyboard to Hindi, for example Gboard Hindi." } },
  { id: "krutidev", title: { hi: "कृतिदेव 010", en: "Krutidev 010" }, sub: { hi: "रेमिंगटन लेआउट", en: "Remington layout" }, tip: { hi: "कीबोर्ड अंग्रेज़ी में ही रखें। कृतिदेव अंग्रेज़ी के बटनों से टाइप होता है।", en: "Keep the keyboard in English. Krutidev is typed on the English keys." } },
];
const MINUTES = [1, 2, 5, 10, 15];
const LEVELS: { id: Difficulty; label: Bi }[] = [
  { id: "easy", label: { hi: "आसान", en: "Easy" } }, { id: "medium", label: { hi: "मध्यम", en: "Medium" } },
  { id: "hard", label: { hi: "कठिन", en: "Hard" } }, { id: "exam", label: { hi: "परीक्षा स्तर", en: "Exam level" } },
];
const LENGTHS: { id: PassageLength; label: Bi }[] = [
  { id: "random", label: { hi: "कोई भी", en: "Any" } }, { id: "short", label: { hi: "छोटा", en: "Short" } },
  { id: "medium", label: { hi: "मध्यम", en: "Medium" } }, { id: "long", label: { hi: "लंबा", en: "Long" } },
];

export default function TypingHome() {
  const { p } = useT();
  const c = useColors();
  const uid = useUid();
  const [format, setFormat] = useState<FormatId>("english");
  const [minutes, setMinutes] = useState(1);
  const [level, setLevel] = useState<Difficulty>("easy");
  const [length, setLength] = useState<PassageLength>("random");
  const history = useQuery({ queryKey: ["typing", uid], enabled: !!uid, queryFn: () => listTyping(uid!) });
  const mine = (history.data ?? []).filter((r) => r.format === format);

  const row = <T extends string | number>(title: Bi, options: { id: T; label: Bi }[], value: T, set: (v: T) => void) => (
    <View style={{ gap: 6 }}>
      <Txt w="semibold" size={14}>{p(title)}</Txt>
      <View style={{ flexDirection: "row", flexWrap: "wrap", rowGap: 8 }}>
        {options.map((o) => <Chip key={o.id} label={p(o.label)} active={o.id === value} onPress={() => set(o.id)} />)}
      </View>
    </View>
  );

  return (
    <Screen>
      <BackHeader title={p({ hi: "टाइपिंग अभ्यास", en: "Typing Practice" })} subtitle={p({ hi: "अंग्रेज़ी, हिंदी और कृतिदेव", en: "English, Hindi and Krutidev" })} />
      <View style={{ padding: space.lg, gap: space.lg }}>
        <Card onPress={() => router.push({ pathname: "/series/[id]", params: { id: "cpct-exam" } })} accessibilityLabel="CPCT typing" style={{ flexDirection: "row", alignItems: "center", gap: space.md }}>
          <Txt size={26}>💻</Txt>
          <View style={{ flex: 1 }}>
            <Txt w="bold">{p({ hi: "MP CPCT टाइपिंग टेस्ट", en: "MP CPCT Typing Tests" })}</Txt>
            <Txt size={13} muted>{p({ hi: "25 पेपर · अंग्रेज़ी 15 मिनट + हिंदी 15 मिनट", en: "25 papers · English 15 min + Hindi 15 min" })}</Txt>
          </View>
          <ChevronRight color={c.muted} size={18} />
        </Card>

        <Card style={{ gap: space.lg }}>
          <View style={{ gap: space.sm }}>
            <Txt w="semibold" size={14}>{p({ hi: "क्या टाइप करना है?", en: "What do you want to type?" })}</Txt>
            {FORMATS.map((f) => (
              <Pressable key={f.id} onPress={() => setFormat(f.id)} accessibilityRole="radio" accessibilityState={{ checked: f.id === format }}
                style={{ borderWidth: 1.5, borderColor: f.id === format ? c.accent : c.border, backgroundColor: f.id === format ? c.selectedBg : c.card, borderRadius: radius.md, paddingHorizontal: space.md, paddingVertical: 10 }}>
                <Txt w="semibold" color={f.id === format ? c.accent : undefined}>{p(f.title)}</Txt>
                <Txt size={12} muted>{p(f.sub)}</Txt>
              </Pressable>
            ))}
            <Txt size={13} muted>{p(FORMATS.find((f) => f.id === format)!.tip)}</Txt>
          </View>
          {row({ hi: "समय", en: "Time" }, MINUTES.map((m) => ({ id: m, label: { hi: `${m} मिनट`, en: `${m} min` } })), minutes, setMinutes)}
          {row({ hi: "स्तर", en: "Level" }, LEVELS, level, setLevel)}
          {row({ hi: "पैसेज", en: "Passage" }, LENGTHS, length, setLength)}
          <Button title={p({ hi: "अभ्यास शुरू करें", en: "Start practice" })} onPress={() => router.push({ pathname: "/typing/practice", params: { format, minutes, level, length } })} />
          <Txt size={12} muted center>{p({ hi: "पहला अक्षर टाइप करते ही समय शुरू होगा।", en: "The timer starts when you type the first letter." })}</Txt>
        </Card>

        {mine.length ? (
          <Card style={{ gap: space.md }}>
            <Txt w="semibold">{`${p({ hi: "मेरी प्रगति", en: "My progress" })}: ${p(FORMATS.find((f) => f.id === format)!.title)}`}</Txt>
            <Stats items={[
              [p({ hi: "सबसे अच्छी Net WPM", en: "Best Net WPM" }), Math.max(...mine.map((r) => r.net))],
              [p({ hi: "औसत शुद्धता", en: "Average accuracy" }), `${Math.round(mine.reduce((s, r) => s + r.accuracy, 0) / mine.length)}%`],
              [p({ hi: "कुल टेस्ट", en: "Tests done" }), mine.length],
            ]} />
            {mine.slice(0, 5).map((r) => (
              <Txt key={r.at} size={13} muted>{`${r.paper ? `CPCT ${r.paper}` : p({ hi: "अभ्यास", en: "Practice" })} · ${r.net} Net WPM · ${Math.round(r.accuracy)}% · ${Math.max(1, Math.round(r.seconds / 60))} ${p({ hi: "मिनट", en: "min" })}`}</Txt>
            ))}
          </Card>
        ) : null}
      </View>
    </Screen>
  );
}
