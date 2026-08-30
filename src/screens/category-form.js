import "../styles/category-form.css";
import { CATEGORY_COLORS } from "../state/app-state.js";
import { formatHM } from "../lib/format.js";

export function mountCategoryForm(hostBody, { category, onSave, onArchive, onCancel }) {
  const isEdit = !!category;
  let name = category?.name || "";
  let color = category?.color || CATEGORY_COLORS[0];
  let goalMin = category?.goalMin || 60;

  const overlay = document.createElement("div");
  overlay.className = "modal-overlay";
  hostBody.appendChild(overlay);

  function render() {
    const swatches = CATEGORY_COLORS.map(
      (c) => `<button type="button" class="swatch ${c === color ? "selected" : ""}" data-color="${c}" style="background:${c}"></button>`,
    ).join("");

    overlay.innerHTML = `
      <div class="modal-card">
        <h3 class="modal-title">${isEdit ? "Edit category" : "New category"}</h3>

        <label class="field">
          <span class="field-label">Name</span>
          <input type="text" name="name" placeholder="e.g. Music" value="${escapeAttr(name)}" />
        </label>

        <div class="field">
          <span class="field-label">Color</span>
          <div class="color-swatches">${swatches}</div>
        </div>

        <div class="field">
          <span class="field-label">Daily goal</span>
          <div class="goal-stepper">
            <button type="button" class="stepper-btn" data-action="goal-down">−</button>
            <span class="goal-value">${formatHM(goalMin * 60)}</span>
            <button type="button" class="stepper-btn" data-action="goal-up">+</button>
          </div>
        </div>

        <div class="modal-actions">
          ${isEdit ? `<button type="button" class="link-btn danger" data-action="archive">Archive</button>` : "<span></span>"}
          <div class="modal-actions-right">
            <button type="button" class="btn-secondary" data-action="cancel">Cancel</button>
            <button type="button" class="btn-primary" data-action="save">${isEdit ? "Save" : "Add category"}</button>
          </div>
        </div>
      </div>
    `;

    const nameInput = overlay.querySelector('input[name="name"]');
    nameInput.addEventListener("input", (e) => {
      name = e.target.value;
    });

    overlay.querySelectorAll(".swatch").forEach((btn) => {
      btn.addEventListener("click", () => {
        color = btn.dataset.color;
        render();
      });
    });

    overlay.querySelector('[data-action="goal-up"]').addEventListener("click", () => {
      goalMin = Math.min(600, goalMin + 15);
      render();
    });
    overlay.querySelector('[data-action="goal-down"]').addEventListener("click", () => {
      goalMin = Math.max(30, goalMin - 15);
      render();
    });

    overlay.querySelector('[data-action="cancel"]').addEventListener("click", () => {
      onCancel();
    });
    overlay.querySelector('[data-action="save"]').addEventListener("click", () => {
      const trimmed = name.trim();
      if (!trimmed) {
        nameInput.focus();
        return;
      }
      onSave({ name: trimmed, color, goalMin });
    });
    const archiveBtn = overlay.querySelector('[data-action="archive"]');
    if (archiveBtn) {
      archiveBtn.addEventListener("click", () => onArchive());
    }
  }

  render();

  return () => {
    overlay.remove();
  };
}

function escapeAttr(value) {
  return String(value).replace(/&/g, "&amp;").replace(/"/g, "&quot;");
}
