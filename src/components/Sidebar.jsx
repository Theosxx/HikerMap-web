const menus = [
  { name: "Pemantauan", icon: "⌖" },
  { name: "Data Pendaki", icon: "♧" },
  { name: "Riwayat Perjalanan", icon: "◷" },
  { name: "Kualitas LoRa", icon: "⌁" },
];

export default function Sidebar({
  activeMenu,
  onNavigate,
  isOpen = false,
  onClose,
}) {
  const handleSelectMenu = (menuName) => {
    onNavigate(menuName);
    onClose?.();
  };

  return (
    <>
      {/* Backdrop overlay untuk mobile/tablet */}
      {isOpen && (
        <div
          className="fixed inset-0 z-[1050] bg-slate-900/50 backdrop-blur-[1px] lg:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-[1100] w-[252px] flex flex-col px-[17px] pt-[27px] pb-4 bg-[#172331] text-[#d5dfeb] transition-transform duration-200 ease-out lg:translate-x-0 ${
          isOpen ? "translate-x-0 shadow-2xl" : "-translate-x-full"
        }`}
      >
        <div className="flex items-center justify-between gap-2 px-2 pb-9">
          <div className="flex items-center gap-[11px]">
            <div className="grid place-items-center w-10 h-10 rounded-[11px] bg-[#294052] text-[#a6d9d0] text-[28px] shrink-0">
              ⌁
            </div>
            <div>
              <h1 className="m-0 text-[#f5f8fb] text-xl font-extrabold leading-tight font-heading">
                HikerMap
              </h1>
              <span className="block mt-1 text-[#93a6b9] text-[9px] tracking-wider">
                MONITORING SYSTEM
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup menu navigasi"
            className="lg:hidden inline-flex items-center justify-center w-8 h-8 rounded-lg text-[#93a6b9] hover:text-white hover:bg-[#2c414f] transition-colors"
          >
            ✕
          </button>
        </div>

        <div className="px-3 pb-[13px] text-[#8998aa] text-[10px] font-bold tracking-wider">
          MENU UTAMA
        </div>

        <nav className="grid gap-1.5">
          {menus.map((menu) => {
            const isActive = activeMenu === menu.name;
            return (
              <button
                key={menu.name}
                type="button"
                className={`flex items-center gap-3 w-full p-3 border-0 rounded-lg text-left text-[13px] transition-colors ${
                  isActive
                    ? "bg-[#2c414f] text-white font-medium shadow-[inset_3px_0_0_#7bb9aa]"
                    : "bg-transparent text-[#aebccc] hover:bg-[#2c414f] hover:text-white"
                }`}
                onClick={() => handleSelectMenu(menu.name)}
              >
                <span className="w-5 text-center text-[19px] leading-none">
                  {menu.icon}
                </span>
                <span>{menu.name}</span>
              </button>
            );
          })}
        </nav>

        <div className="mt-auto">
          <div className="p-[13px] border border-[#344451] rounded-[9px] text-[11px]">
            <span className="block text-[#aebccc] font-medium">
              Gateway LoRa
            </span>
            <span className="block mt-1 text-[#93a6b9] text-[10px]">
              Pemantauan jalur aktif
            </span>
          </div>
          <div className="pt-5 px-[5px] text-[#8496a8] text-[10px]">
            Sistem pemantauan lokal
          </div>
        </div>
      </aside>
    </>
  );
}
