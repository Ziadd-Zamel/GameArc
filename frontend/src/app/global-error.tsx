"use client";

/*
 * The last safety net: the whole layout failed, so the store's styles, fonts and translations are not there. Plain
 * inline styles and both languages, no technical text.
 */
export default function GlobalError({ retry }: { error: unknown; retry: () => void }) {
  return (
    <html lang="ar" dir="rtl">
      <body
        style={{
          margin: 0,
          minHeight: "100vh",
          display: "grid",
          placeItems: "center",
          padding: 24,
          boxSizing: "border-box",
          textAlign: "center",
          background: "#0b1f3d",
          color: "#fff",
          fontFamily: "system-ui, sans-serif",
        }}
      >
        <title>GameArc</title>
        <main>
          <h1 style={{ fontSize: 24, margin: "0 0 8px" }}>حدث خطأ غير متوقع</h1>
          <p style={{ margin: 0, opacity: 0.8 }}>حاول مرة أخرى بعد لحظات.</p>
          <p lang="en" dir="ltr" style={{ margin: "8px 0 24px", opacity: 0.8 }}>
            Something went wrong. Please try again.
          </p>
          <button
            type="button"
            onClick={() => retry()}
            style={{
              height: 44,
              padding: "0 28px",
              border: 0,
              borderRadius: 999,
              background: "#b6e62d",
              color: "#0b1f3d",
              font: "inherit",
              fontWeight: 700,
              cursor: "pointer",
            }}
          >
            حاول مرة أخرى · Try again
          </button>
        </main>
      </body>
    </html>
  );
}
