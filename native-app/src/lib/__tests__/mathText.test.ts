import { mathText } from "../mathText";

test("fractions and degrees from real question text", () => {
  expect(mathText("भिन्नों $\\frac{2}{3}, \\frac{3}{5}$ में")).toBe("भिन्नों 2/3, 3/5 में");
  expect(mathText("कर्क रेखा (\\( 23\\frac{1}{2}^\\circ \\) उत्तरी अक्षांश)")).toBe("कर्क रेखा ( 23 1/2° उत्तरी अक्षांश)");
  expect(mathText("plain text")).toBe("plain text");
});

describe("mathText semicolons", () => {
  it("keeps a normal semicolon", () => {
    expect(mathText("a; b")).toBe("a; b");
  });
});

describe("mathText in the hard papers", () => {
  it("keeps a $ that is a symbol of the question", () => {
    for (const s of ["A $ B का अर्थ A, B का भाई है। व्यंजक 'P @ Q $ R # S' में", "12 # 4 * 36 $ 6 @ 9", "'$' का अर्थ '÷' और '#' का अर्थ '$' है", "A$B#C$D", "$500 and $600", "निरपेक्ष संदर्भ (जैसे $A$1)"]) expect(mathText(s)).toBe(s);
  });
  it("reads formulas", () => {
    expect(mathText("यदि $\\frac{2x-1}{3} - \\frac{x-2}{4} = \\frac{7}{6}$ हो, तो $x$ का")).toBe("यदि (2x-1)/3 - (x-2)/4 = 7/6 हो, तो x का");
    expect(mathText("$\\frac{\\cos\\theta}{1 - \\sin\\theta}$")).toBe("cos θ/(1 - sin θ)");
    expect(mathText("$\\left(\\frac{16}{81}\\right)^{-3/4}$ का")).toBe("(16/81)^(-3/4) का");
    expect(mathText("$\\frac{n(n-3)}{2}$, $\\frac{12 + 5}{2 \\times 3}$, $\\frac{-1}{2}$, $90^\\circ \\Rightarrow x$")).toBe("n(n-3)/2, (12 + 5)/(2 × 3), -1/2, 90° ⇒ x");
    expect(mathText("$= \\frac{180^\\circ - 64^\\circ}{2} = 58^\\circ$, $\\sin\\theta\\cos\\theta = 1$, $\\cos^2\\theta$, $\\sqrt[3]{27}$")).toBe("= (180° - 64°)/2 = 58°, sin θ cos θ = 1, cos²θ, ∛27");
    expect(mathText("$x^2 + \\frac{1}{x^2}$")).toBe("x² + 1/x²");
    expect(mathText("$x = \\sqrt{3} + \\sqrt{2}$, $\\angle BOC = 64^\\circ$")).toBe("x = √3 + √2, ∠BOC = 64°");
    expect(mathText("$CaSO_4 \\cdot \\frac{1}{2}H_2O$, $25\\%$, $a \\neq b$")).toBe("CaSO₄ · 1/2H₂O, 25%, a ≠ b");
  });
  it("turns a saved \\n into a line break", () => {
    expect(mathText("तर्क।\\nP(+2)=R")).toBe("तर्क।\nP(+2)=R");
  });
});
