const SYMBOLS: Record<string, string> = {
  times: "×", div: "÷", pm: "±", cdot: "·", le: "≤", leq: "≤", ge: "≥", geq: "≥", ne: "≠", neq: "≠", approx: "≈", equiv: "≡", sim: "∼",
  circ: "°", angle: "∠", triangle: "△", parallel: "∥", perp: "⊥", infty: "∞", sum: "Σ", dots: "…", ldots: "…", cdots: "…",
  Rightarrow: "⇒", implies: "⇒", rightarrow: "→", to: "→", therefore: "∴", because: "∵",
  alpha: "α", beta: "β", gamma: "γ", delta: "δ", theta: "θ", lambda: "λ", mu: "μ", pi: "π", rho: "ρ", sigma: "σ", phi: "φ", omega: "ω", Delta: "Δ", Omega: "Ω",
  left: "", right: "", quad: " ", lfloor: "⌊", rfloor: "⌋",
};
const SUP: Record<string, string> = { "0": "⁰", "1": "¹", "2": "²", "3": "³", "4": "⁴", "5": "⁵", "6": "⁶", "7": "⁷", "8": "⁸", "9": "⁹", "-": "⁻", "−": "⁻", "+": "⁺", n: "ⁿ" };
const SUB = "₀₁₂₃₄₅₆₇₈₉";

/** Raised text: 2 → ², -1 → ⁻¹; anything longer stays readable as ^(…). */
const sup = (e: string) => {
  const t = e.trim();
  return [...t].every((ch) => SUP[ch]) ? [...t].map((ch) => SUP[ch]).join("") : t.length === 1 ? `^${t}` : `^(${t})`;
};
/** Brackets around a part that would read wrongly without them: (x − 2)/4. */
const group = (x: string, ops: RegExp) => (ops.test(x.trim().slice(1).replace(/\([^()]*\)/g, "")) ? `(${x.trim()})` : x.trim());

const FUNCTIONS = "sin|cos|tan|cot|sec|csc|cosec|log|ln|gcd";
const BEFORE_FN = new RegExp(`([A-Za-z0-9\\u0370-\\u03FF°)])\\s*\\\\(${FUNCTIONS})(?![a-zA-Z])`, "g");
const FN = new RegExp(`\\\\(${FUNCTIONS})(?![a-zA-Z])\\s*(?=([A-Za-z0-9\\u0370-\\u03FF\\\\])?)`, "g");

/** One LaTeX piece as plain text. */
function latex(s: string): string {
  let out = s
    .replace(/\\(?:text|mathrm|mathbf)\s*\{([^{}]*)\}/g, "$1")
    .replace(/\\bar\s*\{([^{}]*)\}/g, "$1\u0304")
    .replace(/\\pmod\s*\{([^{}]*)\}/g, "(mod $1)")
    .replace(/\\bmod(?![a-zA-Z])/g, " mod ")
    .replace(/\\([a-zA-Z]+)/g, (m, name: string) => SYMBOLS[name] ?? m)
    .replace(/\^\s*(?:°|\{\s*°\s*\})/g, "°")
    .replace(BEFORE_FN, "$1 \\$2")
    .replace(FN, (_m, fn: string, next?: string) => (next ? `${fn} ` : fn))
    .replace(/(\d)\s*\\([dt]?frac)/g, "$1 \\$2")
    .replace(/([A-Za-z)])\\([dt]?frac)/g, "$1 · \\$2");
  // innermost first, so roots and powers inside a fraction are already plain text
  for (let i = 0; i < 4; i++) {
    out = out
      .replace(/\\sqrt\s*(\[3\])?\s*\{([^{}]*)\}/g, (_m, cube: string | undefined, x: string) => (cube ? "∛" : "√") + (/^[A-Za-z0-9\u0370-\u03FF\u0900-\u097F]+$/.test(x) ? x : `(${x})`))
      .replace(/\^\{([^{}]*)\}/g, (_m, e: string) => sup(e))
      .replace(/\\[dt]?frac\s*\{([^{}]*)\}\s*\{([^{}]*)\}/g, (_m, a: string, b: string) => `${group(a, /[+\-−]/)}/${group(b, /[+\-−×·]/)}`);
  }
  return out
    .replace(/\\%/g, "%")
    .replace(/\\[()[\]]/g, "")
    .replace(/\\[,;!]/g, " ")
    .replace(/\^([0-9n])/g, (_m, e: string) => sup(e))
    .replace(/([∠△])\s+/g, "$1");
}

/** True when $…$ really wraps a formula. In "A $ B means A is B's brother" the $ is part of the question and must stay. */
function isFormula(inner: string, before: string, after: string): boolean {
  if (inner.includes("\\")) return true;
  if (/[A-Za-z0-9)]$/.test(before) || /^[A-Za-z0-9]/.test(after)) return false; // also Excel's $A$1
  return /^[A-Za-z0-9(+\-−√|=]/.test(inner) && /\S$/.test(inner) && !/[\u0900-\u097F@#&?'"]/.test(inner);
}

/** Turns the LaTeX snippets in question text into readable plain text (e.g. \frac{1}{2} → 1/2). */
export function mathText(s: string): string {
  if (!s || !/[\\$]/.test(s)) return s;
  // a line break that was saved as the two characters "\n" (but not \neq, \nu …)
  let out = s.replace(/\\n(?!(?:eq|e|u|ot|abla|parallel)(?![a-zA-Z]))/g, "\n").replace(/\$\$([^$]+)\$\$/g, "$$$1$$");
  out = out.replace(/\$([^$\n]+)\$/g, (m, inner: string, at: number) =>
    isFormula(inner, out.slice(0, at), out.slice(at + m.length)) ? latex(inner).replace(/([A-Za-z)])_\{?(\d+)\}?/g, (_x, a: string, d: string) => a + [...d].map((n) => SUB[Number(n)]).join("")) : m,
  );
  if (out.includes("\\")) out = latex(out);
  return out.replace(/[ \t]{2,}/g, " ").trim();
}
