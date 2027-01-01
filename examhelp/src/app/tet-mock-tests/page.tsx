import type { Metadata } from "next";

// The 25 full TET tests are no longer listed. Old links land on the subject-wise page.
export const metadata: Metadata = {
  title: "MP TET विषयवार टेस्ट | Subject-wise Tests",
  robots: { index: false, follow: true },
  alternates: { canonical: "https://tettesthub.in/tet/" },
};

export default function Page() {
  return (
    <div style={{ padding: "32px 16px", textAlign: "center" }}>
      <meta httpEquiv="refresh" content="0; url=/tet/" />
      <p>
        <a href="/tet/?level=primary">प्राथमिक / Primary</a> · <a href="/tet/?level=secondary">माध्यमिक / Secondary</a>
      </p>
    </div>
  );
}
