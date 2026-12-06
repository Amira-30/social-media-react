import Modal from "./Modal";

export default function ConfirmDialog({ title, text, confirmLabel = "Delete", loading, onConfirm, onClose }) {
  return (
    <Modal title={title} onClose={onClose}>
      <p className="text-sm text-muted">{text}</p>
      <div className="mt-6 flex justify-end gap-3">
        <button className="btn btn-ghost" onClick={onClose} disabled={loading}>Cancel</button>
        <button className="btn btn-danger" onClick={onConfirm} disabled={loading}>{loading ? "Deleting..." : confirmLabel}</button>
      </div>
    </Modal>
  );
}
