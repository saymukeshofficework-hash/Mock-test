import { seriesById } from "@/data/catalog";
import { normalizeHub } from "../normalize";

test("sections named by id instead of key still group their questions", () => {
  const q = (s: string) => ({ s, a: 0, q: { hi: "प्र", en: "Q" }, o: ["1", "2", "3", "4"] });
  const label = { hi: "भाग", en: "Part" };
  const t = normalizeHub("k", seriesById("hub-g2aeo")!, 15, { sections: [{ id: "gk", label }, { id: "ag", label }], questions: [q("gk"), q("ag"), q("ag")] });
  expect(t.questions.map((x) => [x.section, x.inSection])).toEqual([[0, 0], [1, 0], [1, 1]]);
});
