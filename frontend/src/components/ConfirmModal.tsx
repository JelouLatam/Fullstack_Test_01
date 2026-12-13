import { Modal } from "./Modal";
import { dangerButton, secondaryButton } from "./ui";

export function ConfirmModal({ title, message, confirmLabel, busy, onConfirm, onCancel }: { title: string; message: string; confirmLabel: string; busy?: boolean; onConfirm: () => void; onCancel: () => void }) {
  return (
    <Modal title={title} onClose={onCancel}>
      <p className="text-sm text-slate-600">{message}</p>
      <div className="mt-5 flex justify-end gap-2">
        <button onClick={onCancel} className={secondaryButton}>Cancelar</button>
        <button onClick={onConfirm} disabled={busy} className={`${dangerButton} bg-red-600 !text-white hover:!bg-red-700`}>
          {busy ? "Procesando..." : confirmLabel}
        </button>
      </div>
    </Modal>
  );
}
