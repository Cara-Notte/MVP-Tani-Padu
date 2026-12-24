import { useId, useLayoutEffect, useRef } from "react";
import { Icon } from "./Icon";

export function Dialog({ title, onClose, children, size = "medium" }) {
  const ref = useRef(null);
  const titleId = useId();

  // Closing before the element leaves the page lets the browser return focus to the opener.
  useLayoutEffect(() => {
    const dialog = ref.current;
    dialog.showModal();
    return () => dialog.close();
  }, []);

  return (
    <dialog
      ref={ref}
      className={`dialog dialog-${size}`}
      aria-labelledby={titleId}
      onCancel={(event) => {
        if (event.target !== ref.current) return;
        event.preventDefault();
        onClose();
      }}
    >
      <div className="dialog-head">
        <h2 id={titleId}>{title}</h2>
        <button type="button" className="icon-btn" onClick={onClose} aria-label="Tutup">
          <Icon name="close" />
        </button>
      </div>
      {children}
    </dialog>
  );
}
