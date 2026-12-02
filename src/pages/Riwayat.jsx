export default function Riwayat({ positions = [], loading, error }) {
  // 1. Sortir data berdasarkan receivedAt terbaru
  const history = [...positions].sort(
    (a, b) =>
      new Date(b.receivedAt || 0) - new Date(a.receivedAt || 0)
  );

  // 2. Handle state loading dan error
  if (loading) {
    return (
      <div className="bg-white border border-[#e5e7eb] rounded-xl p-4 sm:p-6">
        <p className="text-[#718096] text-sm">Memuat riwayat posisi...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-white border border-[#e5e7eb] rounded-xl p-4 sm:p-6">
        <div className="bg-[#fef2f2] text-[#991b1b] p-4 rounded-lg border border-[#f87171] text-center text-sm">
          {error}
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white border border-[#e5e7eb] rounded-xl p-4 sm:p-6 overflow-hidden">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 sm:gap-4 mb-5 sm:mb-[22px]">
        <div>
          <h3 className="m-0 mb-1.5 text-[#1e293b] text-lg sm:text-xl font-bold">
            Riwayat Perjalanan
          </h3>
          <p className="m-0 text-[#718096] text-xs sm:text-[13px]">
            Rekaman posisi GPS yang diterima dan tersimpan di database.
          </p>
        </div>
        <span className="self-start sm:self-auto bg-[#edf5f3] text-[#39816f] px-3.5 py-2 rounded-lg text-xs font-semibold whitespace-nowrap">
          {history.length} Rekaman
        </span>
      </div>

      {history.length === 0 ? (
        <div className="py-11 px-4 text-center text-[#718096] text-sm">
          Belum ada riwayat posisi.
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {history.map((item) => (
            <div
              className="p-4 sm:px-[19px] sm:py-[17px] border border-[#e8edf2] rounded-[10px] bg-white transition-all hover:border-[#b9d5ce] hover:shadow-[0_3px_12px_rgba(30,41,59,0.05)]"
              key={item.id ?? item.counter}
            >
              <div className="flex items-center justify-between gap-3 mb-4">
                <div className="flex items-center gap-2.5 text-[#243b53] text-sm">
                  <span className="flex w-[30px] h-[30px] items-center justify-center bg-[#edf3f8] text-[#315d7c] rounded-lg text-[19px] shrink-0">
                    ⌖
                  </span>
                  <strong>Paket #{item.counter}</strong>
                </div>

                <span
                  className={`px-3 py-1 rounded-full text-xs font-bold shrink-0 ${
                    item.status === "FIX"
                      ? "bg-[#e6f5ed] text-[#218354]"
                      : "bg-[#fff0ed] text-[#d34c3e]"
                  }`}
                >
                  {item.status}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-[15px] mb-3.5">
                <div className="flex flex-col gap-1">
                  <span className="text-[#8a98a9] text-[11px]">Latitude</span>
                  <strong className="text-[#334155] text-[13px] break-all">
                    {item.status === "FIX"
                      ? Number(item.latitude).toFixed(6)
                      : "-"}
                  </strong>
                </div>
                <div className="flex flex-col gap-1">
                  <span className="text-[#8a98a9] text-[11px]">Longitude</span>
                  <strong className="text-[#334155] text-[13px] break-all">
                    {item.status === "FIX"
                      ? Number(item.longitude).toFixed(6)
                      : "-"}
                  </strong>
                </div>
                <div className="flex flex-col gap-1">
                  <span className="text-[#8a98a9] text-[11px]">
                    Ketinggian
                  </span>
                  <strong className="text-[#334155] text-[13px]">
                    {item.status === "FIX"
                      ? `${Number(item.altitude).toFixed(1)} m`
                      : "-"}
                  </strong>
                </div>
              </div>

              <div className="flex flex-col gap-1 pt-3 border-t border-[#edf0f4]">
                <span className="text-[#8a98a9] text-[11px]">
                  Waktu diterima
                </span>
                <strong className="text-[#334155] text-[13px] break-words">
                  {item.receivedAt
                    ? new Date(item.receivedAt).toLocaleString("id-ID", {
                        day: "2-digit",
                        month: "short",
                        year: "numeric",
                        hour: "2-digit",
                        minute: "2-digit",
                        second: "2-digit",
                      })
                    : "-"}
                </strong>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
