import "../styles/history.css";

export function renderHistorySection(state, categories, historyDerived) {
  const tabs = categories
    .map(
      (c) => `
        <button class="history-tab ${c.id === state.historyCategoryId ? "active" : ""} ${c.archived ? "archived" : ""}"
          data-action="select-history-category" data-category-id="${c.id}">${c.name}</button>
      `,
    )
    .join("");

  if (!historyDerived) {
    return `
      <section class="history-section">
        <div class="history-tabs">${tabs}</div>
        <p class="empty-state">No category selected yet.</p>
      </section>
    `;
  }

  const bars = historyDerived.chart
    .map(
      (c) => `
        <div class="chart-col">
          <div class="chart-bar" style="height:${c.heightPct}%;background:${c.color};"></div>
          <span class="chart-tick">${c.tick}</span>
        </div>
      `,
    )
    .join("");

  const rows = historyDerived.days
    .map(
      (d) => `
        <div class="day-row">
          <div class="day-left">
            <span class="day-label">${d.label}</span>
            <span class="day-note">${d.note}</span>
          </div>
          <div class="day-right">
            <span class="day-total">${d.total}</span>
            <span class="day-dot" style="background:${d.dot}"></span>
          </div>
        </div>
      `,
    )
    .join("");

  return `
    <section class="history-section">
      <div class="history-tabs">${tabs}</div>
      <div class="history-heading">
        <h2>Last two weeks</h2>
        <p class="history-summary">${historyDerived.historySummary}</p>
      </div>
      <div class="chart-row">${bars}</div>
      <div class="day-list">${rows}</div>
    </section>
  `;
}
