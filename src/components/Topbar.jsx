export default function Topbar({ activeMenu, onMenuClick }) {
  return (
    <header className="sticky top-0 z-[900] h-[67px] flex items-center justify-between gap-3 px-4 sm:px-6 lg:px-[30px] border-b border-[#e8edf2] bg-white/95 backdrop-blur-sm">
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onMenuClick}
          aria-label="Buka menu navigasi"
          className="lg:hidden inline-flex items-center justify-center w-9 h-9 rounded-lg border border-[#e2e8f0] bg-white text-[#344256] hover:bg-slate-50 transition-colors shrink-0"
        >
          <svg
            className="w-5 h-5"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <line x1="3" y1="6" x2="21" y2="6" />
            <line x1="3" y1="12" x2="21" y2="12" />
            <line x1="3" y1="18" x2="21" y2="18" />
          </svg>
        </button>

        <div className="flex items-center gap-2 sm:gap-3 text-xs text-[#8995a3] truncate">
          <span className="hidden sm:inline">HikerMap</span>
          <span className="hidden sm:inline">/</span>
          <strong className="text-[#344256] font-semibold truncate">
            {activeMenu}
          </strong>
        </div>
      </div>

      <div className="flex items-center gap-2.5 shrink-0">
        <div className="inline-flex items-center gap-[7px] px-2.5 py-1.5 rounded-md bg-[#f0f7f3] text-[#39795f] text-[11px] font-medium">
          <span className="w-[7px] h-[7px] rounded-full bg-[#53bd91] animate-pulse" />
          <span className="hidden sm:inline">Sistem Aktif</span>
          <span className="sm:hidden">Aktif</span>
        </div>
      </div>
    </header>
  );
}
