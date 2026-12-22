import { useEffect, useRef } from "react";
import type { ReactNode, RefObject } from "react";
import { color, radius, space, zIndex } from "./tokens";

export interface ModalProps {
  open: boolean;
  /** Called on Escape or scrim click. Ignored while dismissable is false. */
  onClose: () => void;
  /** id of the element that labels the dialog (aria-labelledby) */
  labelledBy: string;
  /** id of the element that describes the dialog (aria-describedby) */
  describedBy?: string;
  /** When false, Escape and scrim clicks do not dismiss (e.g. during async work). */
  dismissable?: boolean;
  /** Element that should receive focus when the dialog opens. Defaults to first focusable element. */
  initialFocusRef?: RefObject<HTMLElement>;
  children: ReactNode;
}

const FOCUSABLE = "button:not(:disabled), [href], input:not(:disabled), select:not(:disabled), textarea:not(:disabled), [tabindex]:not([tabindex='-1'])";

export function Modal({
  open,
  onClose,
  labelledBy,
  describedBy,
  dismissable = true,
  initialFocusRef,
  children,
}: ModalProps) {
  const panelRef = useRef<HTMLDivElement>(null);
  const restoreRef = useRef<HTMLElement | null>(null);

  // Capture the trigger on open; restore focus on close.
  useEffect(() => {
    if (open) {
      restoreRef.current = document.activeElement as HTMLElement | null;
      const target = initialFocusRef?.current ?? panelRef.current?.querySelector<HTMLElement>(FOCUSABLE);
      target?.focus();
      return () => {
        restoreRef.current?.focus?.();
      };
    }
  }, [open, initialFocusRef]);

  // Escape key.
  useEffect(() => {
    if (!open || !dismissable) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, dismissable, onClose]);

  if (!open) return null;

  const trapTab = (e: React.KeyboardEvent) => {
    if (e.key !== "Tab") return;
    const items = panelRef.current?.querySelectorAll<HTMLElement>(FOCUSABLE);
    if (!items || items.length === 0) return;
    const first = items[0];
    const last = items[items.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  };

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        backgroundColor: color.surfaceScrim,
        zIndex: zIndex.modal,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
      onMouseDown={(e) => {
        if (dismissable && e.target === e.currentTarget) onClose();
      }}
    >
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={labelledBy}
        aria-describedby={describedBy}
        onKeyDown={trapTab}
        style={{
          backgroundColor: color.surface,
          borderRadius: radius.surface,
          padding: space.lg,
          maxWidth: 420,
          width: "90%",
          boxShadow: "0 10px 30px rgba(0,0,0,0.25)",
        }}
      >
        {children}
      </div>
    </div>
  );
}
