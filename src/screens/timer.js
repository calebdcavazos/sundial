import "../styles/timer.css";
import { ringMarkup, ringArcAttrs } from "../components/ring.js";

function renderCategoryChip(chip) {
  const pctClamped = Math.min(100, Math.round(chip.pct * 100));
  return `
    <button class="category-chip ${chip.isSelected ? "selected" : ""}" data-action="select-category" data-category-id="${chip.id}">
      <span class="chip-ring" id="chip-ring-${chip.id}" style="background:conic-gradient(${chip.color} ${pctClamped}%, #E2D6C1 0)">
        <span class="chip-ring-hole"></span>
      </span>
      <span class="chip-text">
        <span class="chip-name">${chip.name}</span>
        <span class="chip-meta" id="chip-meta-${chip.id}">${chip.goalLabel} goal</span>
      </span>
    </button>
  `;
}

export function renderTimerSection(state, dashboard) {
  const chips = dashboard.categoryChips.map(renderCategoryChip).join("");

  if (!dashboard.selected) {
    return `
      <section class="timer-section">
        <div class="category-strip">
          ${chips}
          <button class="category-chip category-chip--add" data-action="add-category">+ New</button>
        </div>
        <p class="empty-state">Add a category to start tracking focus time.</p>
      </section>
    `;
  }

  const { selected, hero } = dashboard;

  return `
    <section class="timer-section">
      <div class="category-strip">
        ${chips}
        <button class="category-chip category-chip--add" data-action="add-category">+ New</button>
      </div>

      <div class="hero-header">
        <span class="hero-dot" style="background:${selected.color}"></span>
        <span class="hero-name">${selected.name}</span>
        <button class="link-btn link-btn--sm" data-action="edit-category" data-category-id="${selected.id}">Edit</button>
      </div>

      <div class="ring-wrap">
        ${ringMarkup(hero.pct, hero.hit)}
        <div class="ring-center">
          <span class="state-label" id="state-label" style="color:${hero.stateColor}">${hero.stateLabel}</span>
          <span class="session-clock" id="session-clock">${hero.sessionClock}</span>
          <span class="progress-line" id="progress-line">${hero.progressLabel}</span>
        </div>
      </div>

      <div class="timer-controls">
        <button class="btn-primary btn-primary--lg" data-action="primary">${hero.primaryLabel}</button>
        ${
          state.timer === "paused"
            ? `<button class="btn-secondary btn-secondary--lg" data-action="finish-day">Finish day</button>`
            : ""
        }
        <p class="encouragement" id="encouragement">${hero.encouragement}</p>
      </div>

      <div class="goal-row">
        <div class="goal-info">
          <span class="goal-label">Today's goal</span>
          ${
            state.editingGoal
              ? `<div class="goal-stepper">
                  <button class="stepper-btn" data-action="goal-down">−</button>
                  <span class="goal-value" id="goal-value">${hero.goalLabel}</span>
                  <button class="stepper-btn" data-action="goal-up">+</button>
                </div>`
              : `<span class="goal-value" id="goal-value">${hero.goalLabel}</span>`
          }
        </div>
        <button class="link-btn link-btn--sm" data-action="toggle-goal-edit">${state.editingGoal ? "Done" : "Edit"}</button>
      </div>
    </section>
  `;
}

export function updateTimerTick(container, state, dashboard) {
  const { hero, selected } = dashboard;
  if (!hero || !selected) return;

  const clockEl = container.querySelector("#session-clock");
  if (clockEl) clockEl.textContent = hero.sessionClock;

  const progressEl = container.querySelector("#progress-line");
  if (progressEl) progressEl.textContent = hero.progressLabel;

  const stateLabelEl = container.querySelector("#state-label");
  if (stateLabelEl) {
    stateLabelEl.textContent = hero.stateLabel;
    stateLabelEl.style.color = hero.stateColor;
  }

  const encouragementEl = container.querySelector("#encouragement");
  if (encouragementEl) encouragementEl.textContent = hero.encouragement;

  const arc = container.querySelector("#ring-arc");
  if (arc) {
    const { offset, stroke } = ringArcAttrs(hero.pct, hero.hit);
    arc.setAttribute("stroke-dashoffset", offset);
    arc.setAttribute("stroke", stroke);
  }

  const chipRing = container.querySelector(`#chip-ring-${selected.id}`);
  if (chipRing) {
    const pctClamped = Math.min(100, Math.round(hero.pct * 100));
    chipRing.style.background = `conic-gradient(${selected.color} ${pctClamped}%, #E2D6C1 0)`;
  }
}
