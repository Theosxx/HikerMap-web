export default function KualitasLoRa({ positions, loading, error }) {
  return (
    <div className="bg-white border border-[#e5e7eb] rounded-xl p-4 sm:p-6 overflow-hidden">
      <div className="mb-5">
        <h2 className="m-0 mb-1.5 text-lg sm:text-xl font-bold text-[#1e293b]">
          Kualitas Komunikasi LoRa
        </h2>
        <p className="m-0 text-[#718096] text-xs sm:text-[13px]">
          Pemantauan RSSI dan SNR dari paket yang diterima.
        </p>
      </div>

      {error && (
        <div className="mb-4 bg-[#fef2f2] text-[#991b1b] p-4 rounded-lg border border-[#f87171] text-sm">
          {error}
        </div>
      )}

      {loading && (
        <p className="mb-4 text-[#718096] text-sm">Memuat data...</p>
      )}

      <div className="w-full overflow-x-auto">
        <table className="w-full border-collapse text-left mt-2">
          <thead>
            <tr className="bg-[#f8fafc] border-b border-[#e5e7eb]">
              <th className="px-3 py-3 text-xs font-semibold text-[#64748b] whitespace-nowrap">
                Counter
              </th>
              <th className="px-3 py-3 text-xs font-semibold text-[#64748b] whitespace-nowrap">
                RSSI (dBm)
              </th>
              <th className="px-3 py-3 text-xs font-semibold text-[#64748b] whitespace-nowrap">
                SNR (dB)
              </th>
              <th className="px-3 py-3 text-xs font-semibold text-[#64748b] whitespace-nowrap">
                Status GPS
              </th>
              <th className="px-3 py-3 text-xs font-semibold text-[#64748b] whitespace-nowrap">
                Waktu Diterima
              </th>
            </tr>
          </thead>

          <tbody>
            {positions.map((p) => (
              <tr
                key={`${p.deviceId}-${p.counter}`}
                className="border-b border-[#e5e7eb] hover:bg-[#f5f9f8] transition-colors"
              >
                <td className="px-3 py-3 text-xs sm:text-sm font-medium text-[#1e293b] whitespace-nowrap">
                  {p.counter}
                </td>
                <td className="px-3 py-3 text-xs sm:text-sm text-[#475569] whitespace-nowrap">
                  {p.rssi}
                </td>
                <td className="px-3 py-3 text-xs sm:text-sm text-[#475569] whitespace-nowrap">
                  {p.snr}
                </td>
                <td className="px-3 py-3 text-xs sm:text-sm whitespace-nowrap">
                  <span
                    className={`inline-block px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                      p.status === "FIX"
                        ? "bg-[#e6f5ed] text-[#218354]"
                        : "bg-[#fff0ed] text-[#d34c3e]"
                    }`}
                  >
                    {p.status}
                  </span>
                </td>
                <td className="px-3 py-3 text-xs sm:text-sm text-[#475569] whitespace-nowrap">
                  {p.receivedAt
                    ? new Date(p.receivedAt).toLocaleString("id-ID")
                    : "-"}
                </td>
              </tr>
            ))}

            {!loading && positions.length === 0 && (
              <tr>
                <td
                  colSpan="5"
                  className="px-3 py-6 text-center text-xs sm:text-sm text-[#718096]"
                >
                  Belum ada data komunikasi.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
