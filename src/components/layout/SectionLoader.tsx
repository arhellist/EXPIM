/** Лоадер раздела при переходе по навигации (не скелетон). */
export function SectionLoader() {
  return (
    <div
      className="expim-page-loader"
      aria-busy="true"
      aria-live="polite"
      data-testid="section-loader"
    >
      <div className="expim-spinner" aria-hidden />
      <p className="expim-loader-text">Загрузка…</p>
    </div>
  );
}