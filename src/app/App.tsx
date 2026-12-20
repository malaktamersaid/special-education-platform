function App() {
  return (
    <main className="flex min-h-screen items-center justify-center px-6 py-12">
      <section className="w-full max-w-2xl rounded-[2rem] border border-primary-soft bg-surface p-8 text-center shadow-sm sm:p-12">
        <div
          aria-hidden="true"
          className="mx-auto mb-6 flex size-20 items-center justify-center rounded-3xl bg-primary-soft text-3xl"
        >
          🌱
        </div>

        <p className="mb-3 text-sm font-semibold tracking-wide text-primary">
          منصة تعليمية عربية
        </p>

        <h1 className="mb-4 text-3xl font-bold leading-relaxed text-text sm:text-4xl">
          نتعلّم خطوة بخطوة
        </h1>

        <p className="mx-auto max-w-lg text-base leading-8 text-muted sm:text-lg">
          تم تجهيز أساس المشروع. ستُبنى الواجهات والأنشطة التعليمية في المراحل
          التالية بعد مراجعة كل مرحلة واعتمادها.
        </p>
      </section>
    </main>
  );
}

export default App;
