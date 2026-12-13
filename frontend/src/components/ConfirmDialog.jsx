import { dangerBtn, ghostBtn } from '../utils/styles';
import Modal from './Modal';

export default function ConfirmDialog({
  open,
  title,
  message,
  confirmLabel = 'Confirm',
  tone = 'danger',
  busy = false,
  onConfirm,
  onClose,
}) {
  return (
    <Modal
      open={open}
      title={title}
      onClose={onClose}
      footer={
        <>
          <button type="button" className={ghostBtn} onClick={onClose} disabled={busy}>
            Keep
          </button>
          <button
            type="button"
            className={tone === 'danger' ? dangerBtn : ghostBtn}
            onClick={onConfirm}
            disabled={busy}
          >
            {confirmLabel}
          </button>
        </>
      }
    >
      <p>{message}</p>
    </Modal>
  );
}
