import HikerMap from "../components/HikerMap";

export default function Dashboard({ positions, loading, error }) {
  const latest = positions[0];

  const fixedPositions = positions.filter((p) => p.status === "FIX");
  const noFixPositions = positions.filter((p) => p.status === "NOFIX");

  const avgRssi = positions.length
    ? (
        positions.reduce((sum, p) => sum + p.rssi, 0) / positions.length
      ).toFixed(1)
    : "-";

  const stats = [
    { label: "Total Data Posisi", value: positions.length },
    { label: "GPS FIX", value: fixedPositions.length },
    { label: "GPS NOFIX", value: noFixPositions.length },
    { label: "Rata-rata RSSI", value: avgRssi },
  ];

  return (
    <div className="space-y-6">
      <div className="mb-5 sm:mb-6">
        <h2 className="mt-1 mb-1.5 text-[#1e2c3d] text-xl sm:text-[25px] font-extrabold">
          Pemantauan Pendaki
        </h2>
        <p className="m-0 text-[#8793a2] text-xs sm:text-sm">
          Data posisi dari backend HikerMap.
        </p>
      </div>

      {error && (
        <div className="p-4 rounded-lg bg-[#fef2f2] border border-[#f87171] text-[#991b1b] text-sm">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3 sm:gap-4 mb-6">
        {stats.map((stat) => (
          <div
            className="bg-white border border-[#e5e7eb] rounded-xl p-4 sm:p-5 flex flex-col justify-between"
            key={stat.label}
          >
            <span className="text-[#6b7280] text-xs sm:text-sm">
              {stat.label}
            </span>
            <h3 className="mt-2 sm:mt-3 mb-0 text-2xl sm:text-[26px] font-extrabold text-[#1e293b]">
              {loading ? "..." : stat.value}
            </h3>
          </div>
        ))}
      </div>

      <HikerMap positions={positions} />

      <div className="bg-white border border-[#e5e7eb] rounded-xl p-4 sm:p-6 overflow-hidden">
        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3 sm:gap-4 mb-5">
          <div>
            <h3 className="m-0 mb-1.5 text-lg sm:text-xl font-bold text-[#1e293b]">
              Informasi Posisi Terbaru
            </h3>
            <p className="m-0 text-[#718096] text-xs sm:text-[13px]">
              Data terakhir yang diterima dari perangkat gateway.
            </p>
          </div>

          {latest && (
            <span
              className={`self-start shrink-0 px-3 py-1.5 rounded-full text-xs font-bold ${
                latest.status === "FIX"
                  ? "bg-[#e6f5ed] text-[#218354]"
                  : "bg-[#fff0ed] text-[#d34c3e]"
              }`}
            >
              {latest.status}
            </span>
          )}
        </div>

        {loading && (
          <p className="text-[#718096] text-sm">Memuat informasi posisi...</p>
        )}

        {!loading && !latest && (
          <p className="text-[#718096] text-sm">
            Belum ada data posisi di database.
          </p>
        )}

        {latest && (
          <>
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1.5 sm:gap-3 px-4 py-3.5 bg-[#f8fafc] border border-[#e8edf2] rounded-[9px] mb-5">
              <span className="text-[#718096] text-[13px]">
                Terakhir diperbarui
              </span>
              <strong className="text-[#334155] text-[13px]">
                {latest.receivedAt
                  ? new Date(latest.receivedAt).toLocaleString("id-ID")
                  : "-"}
              </strong>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-[18px]">
              <div className="p-4 sm:p-[18px] border border-[#e5eaf0] rounded-[10px]">
                <div className="flex items-center gap-2.5 pb-3.5 mb-1.5 border-b border-[#edf0f4]">
                  <span className="w-[30px] h-[30px] flex items-center justify-center bg-[#edf3f8] text-[#315d7c] rounded-lg text-xl shrink-0">
                    ⌖
                  </span>
                  <h4 className="m-0 text-sm font-bold text-[#334155]">
                    Informasi GPS
                  </h4>
                </div>

                <div className="flex justify-between items-center gap-3 py-3 border-b border-[#f0f2f5] text-[13px]">
                  <span className="text-[#718096]">Latitude</span>
                  <strong className="text-[#1e293b] text-right break-all">
                    {latest.latitude}
                  </strong>
                </div>

                <div className="flex justify-between items-center gap-3 py-3 border-b border-[#f0f2f5] text-[13px]">
                  <span className="text-[#718096]">Longitude</span>
                  <strong className="text-[#1e293b] text-right break-all">
                    {latest.longitude}
                  </strong>
                </div>

                <div className="flex justify-between items-center gap-3 py-3 border-b border-[#f0f2f5] text-[13px]">
                  <span className="text-[#718096]">Ketinggian</span>
                  <strong className="text-[#1e293b] text-right">
                    {latest.altitude} m
                  </strong>
                </div>

                <div className="flex justify-between items-center gap-3 py-3 border-b border-[#f0f2f5] text-[13px]">
                  <span className="text-[#718096]">Jumlah Satelit</span>
                  <strong className="text-[#1e293b] text-right">
                    {latest.satellites}
                  </strong>
                </div>

                <div className="flex justify-between items-center gap-3 py-3 text-[13px]">
                  <span className="text-[#718096]">HDOP</span>
                  <strong className="text-[#1e293b] text-right">
                    {latest.hdop}
                  </strong>
                </div>
              </div>

              <div className="p-4 sm:p-[18px] border border-[#e5eaf0] rounded-[10px]">
                <div className="flex items-center gap-2.5 pb-3.5 mb-1.5 border-b border-[#edf0f4]">
                  <span className="w-[30px] h-[30px] flex items-center justify-center bg-[#edf3f8] text-[#315d7c] rounded-lg text-xl shrink-0">
                    ⌁
                  </span>
                  <h4 className="m-0 text-sm font-bold text-[#334155]">
                    Kualitas Komunikasi LoRa
                  </h4>
                </div>

                <div className="flex justify-between items-center gap-3 py-3 border-b border-[#f0f2f5] text-[13px]">
                  <span className="text-[#718096]">RSSI</span>
                  <strong className="text-[#1e293b] text-right">
                    {latest.rssi} dBm
                  </strong>
                </div>

                <div className="flex justify-between items-center gap-3 py-3 border-b border-[#f0f2f5] text-[13px]">
                  <span className="text-[#718096]">SNR</span>
                  <strong className="text-[#1e293b] text-right">
                    {latest.snr} dB
                  </strong>
                </div>

                <div className="flex justify-between items-center gap-3 py-3 text-[13px]">
                  <span className="text-[#718096]">Counter Paket</span>
                  <strong className="text-[#1e293b] text-right">
                    #{latest.counter}
                  </strong>
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
