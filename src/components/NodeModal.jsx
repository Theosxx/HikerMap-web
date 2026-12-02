import { useEffect } from "react";

/**
 * Modal responsif yang dapat ditutup dengan klik backdrop, tombol tutup, atau tombol Escape.
 */
export default function NodeModal({
  isOpen,
  onClose,
  titleId,
  title,
  subtitle,
  icon = "⌖",
  headerExtra,
  footer,
  children,
}) {
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        onClose();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[1200] flex items-center justify-center p-3 sm:p-6 bg-slate-900/50 backdrop-blur-[2px]"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
    >
      <div
        className="w-full max-w-3xl max-h-[88vh] flex flex-col bg-white rounded-2xl border border-[#e5e7eb] shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 px-4 py-4 sm:px-6 sm:py-5 border-b border-[#e5e7eb] bg-white">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <span className="flex w-10 h-10 items-center justify-center bg-[#edf3f8] text-[#315d7c] rounded-xl text-xl shrink-0">
                {icon}
              </span>
              <div className="min-w-0">
                <h4
                  id={titleId}
                  className="m-0 text-base sm:text-lg font-bold text-[#1e293b] truncate"
                >
                  {title}
                </h4>
                {subtitle && (
                  <p className="m-0 mt-0.5 text-xs text-[#718096]">
                    {subtitle}
                  </p>
                )}
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup modal"
              className="sm:hidden inline-flex items-center justify-center w-8 h-8 rounded-lg border border-[#e5e7eb] text-[#64748b] hover:bg-slate-100 hover:text-[#1e293b] transition-colors shrink-0"
            >
              ✕
            </button>
          </div>

          <div className="flex items-center justify-between sm:justify-end gap-2">
            {headerExtra}

            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup modal"
              className="hidden sm:inline-flex items-center justify-center w-8 h-8 rounded-lg border border-[#e5e7eb] text-[#64748b] hover:bg-slate-100 hover:text-[#1e293b] transition-colors shrink-0"
            >
              ✕
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-4 sm:p-6 bg-[#f8fafc]">
          {children}
        </div>

        <div className="px-4 sm:px-6 py-3.5 border-t border-[#e5e7eb] bg-white flex justify-end gap-2">
          {footer ?? (
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg bg-[#172331] hover:bg-[#2c414f] text-white text-xs sm:text-[13px] font-semibold transition-colors"
            >
              Tutup
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
