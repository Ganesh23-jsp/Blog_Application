import Overlay from "./Overlay";

export default function ConfirmDialog({ title, text, confirmLabel, busy, onConfirm, onCancel }) {
  return (
    // Keep the destructive action and its cancellation control together in a modal
    <Overlay onClose={onCancel}>
      <section className="modal modal--confirm glass glass--strong" role="alertdialog" aria-modal="true" aria-label={title}>
        <h2>{title}</h2>
        <p className="muted">{text}</p>
        <div className="modal__buttons">
          <button type="button" className="btn btn--ghost" onClick={onCancel}>
            Cancel
          </button>
          <button type="button" className="btn btn--danger" onClick={onConfirm} disabled={busy}>
            {busy ? "Working…" : confirmLabel}
          </button>
        </div>
      </section>
    </Overlay>
  );
}
