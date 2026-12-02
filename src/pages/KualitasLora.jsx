import { useMemo, useState } from "react";
import NodeModal from "../components/NodeModal";
import { formatDateTime, groupPositionsByNode } from "../utils/positions";

function getSignalBadge(rssi) {
  const value = Number(rssi);
  if (!Number.isFinite(value)) {
    return {
      label: "Tidak Diketahui",
      className: "bg-slate-100 text-slate-600",
    };
  }
  if (value >= -85) {
    return { label: "Sangat Baik", className: "bg-[#e6f5ed] text-[#218354]" };
  }
  if (value >= -105) {
    return { label: "Baik", className: "bg-[#edf3f8] text-[#315d7c]" };
  }
  if (value >= -115) {
    return { label: "Cukup", className: "bg-[#fef3c7] text-[#92400e]" };
  }
  return { label: "Lemah", className: "bg-[#fff0ed] text-[#d34c3e]" };
}

function calcAverage(items, field) {
  const valid = items
    .map((item) => Number(item[field]))
    .filter((num) => Number.isFinite(num));

  if (valid.length === 0) return "-";
  const sum = valid.reduce((acc, num) => acc + num, 0);
  return (sum / valid.length).toFixed(1);
}

export default function KualitasLoRa({ positions = [], loading, error }) {
  const [selectedNodeId, setSelectedNodeId] = useState(null);

  const nodeGroups = useMemo(
    () =>
      groupPositionsByNode(positions).map((group) => ({
        ...group,
        avgRssi: calcAverage(group.items, "rssi"),
        avgSnr: calcAverage(group.items, "snr"),
      })),
    [positions]
  );

  const selectedNode = useMemo(
    () =>
      nodeGroups.find((group) => group.deviceId === selectedNodeId) || null,
    [nodeGroups, selectedNodeId]
  );

  if (loading) {
    return (
      <div className="bg-white border border-[#e5e7eb] rounded-xl p-4 sm:p-6">
        <p className="text-[#718096] text-sm">Memuat data kualitas LoRa...</p>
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
    <>
      <div className="bg-white border border-[#e5e7eb] rounded-xl p-4 sm:p-6 overflow-hidden">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 sm:gap-4 mb-5 sm:mb-6">
          <div>
            <h2 className="m-0 mb-1.5 text-lg sm:text-xl font-bold text-[#1e293b]">
              Kualitas Komunikasi LoRa
            </h2>
            <p className="m-0 text-[#718096] text-xs sm:text-[13px]">
              Pilih node untuk membuka detail RSSI dan SNR dari paket yang
              diterima.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto">
            <span className="bg-[#edf3f8] text-[#315d7c] px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap">
              {nodeGroups.length} Node
            </span>
            <span className="bg-[#edf5f3] text-[#39816f] px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap">
              {positions.length} Total Paket
            </span>
          </div>
        </div>

        {nodeGroups.length === 0 ? (
          <div className="py-11 px-4 text-center text-[#718096] text-sm">
            Belum ada data komunikasi.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3 sm:gap-4">
            {nodeGroups.map((group) => {
              const latest = group.latest;
              const signal = getSignalBadge(latest?.rssi);

              return (
                <button
                  type="button"
                  key={group.deviceId}
                  onClick={() => setSelectedNodeId(group.deviceId)}
                  className="group text-left p-4 sm:p-5 border border-[#e8edf2] rounded-xl bg-white transition-all hover:border-[#7bb9aa] hover:shadow-[0_6px_18px_rgba(30,41,59,0.06)] focus:outline-none focus:ring-2 focus:ring-[#7bb9aa]"
                >
                  <div className="flex items-start justify-between gap-3 mb-4">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="flex w-9 h-9 items-center justify-center bg-[#edf3f8] text-[#315d7c] rounded-lg text-lg shrink-0">
                        ⌁
                      </span>
                      <div className="min-w-0">
                        <strong className="block text-[#1e293b] text-sm sm:text-base truncate">
                          {group.deviceId}
                        </strong>
                        <span className="text-[#718096] text-xs">
                          {group.totalCount} paket diterima
                        </span>
                      </div>
                    </div>

                    <span
                      className={`px-2.5 py-1 rounded-full text-[11px] font-bold shrink-0 ${signal.className}`}
                    >
                      {signal.label}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-3 p-3 rounded-lg bg-[#f8fafc] border border-[#edf0f4] mb-3.5">
                    <div>
                      <span className="block text-[#8a98a9] text-[11px]">
                        RSSI Terbaru / Rata-rata
                      </span>
                      <strong className="block mt-0.5 text-[#334155] text-xs">
                        {latest?.rssi ?? "-"} dBm{" "}
                        <span className="font-normal text-[#718096]">
                          ({group.avgRssi})
                        </span>
                      </strong>
                    </div>
                    <div>
                      <span className="block text-[#8a98a9] text-[11px]">
                        SNR Terbaru / Rata-rata
                      </span>
                      <strong className="block mt-0.5 text-[#334155] text-xs">
                        {latest?.snr ?? "-"} dB{" "}
                        <span className="font-normal text-[#718096]">
                          ({group.avgSnr})
                        </span>
                      </strong>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-1 text-xs">
                    <span className="text-[#718096] truncate">
                      {formatDateTime(latest?.receivedAt)}
                    </span>
                    <span className="text-[#23785d] font-semibold shrink-0 group-hover:translate-x-0.5 transition-transform">
                      Lihat Detail →
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>

      <NodeModal
        isOpen={Boolean(selectedNode)}
        onClose={() => setSelectedNodeId(null)}
        titleId="modal-lora-title"
        icon="⌁"
        title={
          selectedNode
            ? `Kualitas LoRa: ${selectedNode.deviceId}`
            : ""
        }
        subtitle={
          selectedNode
            ? `${selectedNode.totalCount} paket • Rata-rata RSSI ${selectedNode.avgRssi} dBm • Rata-rata SNR ${selectedNode.avgSnr} dB`
            : ""
        }
        headerExtra={
          selectedNode?.latest && (
            <span
              className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                getSignalBadge(selectedNode.latest.rssi).className
              }`}
            >
              {getSignalBadge(selectedNode.latest.rssi).label}
            </span>
          )
        }
      >
        {selectedNode && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="bg-white border border-[#e5e7eb] rounded-xl p-3.5">
                <span className="block text-[#6b7280] text-xs">
                  Total Paket
                </span>
                <strong className="block mt-1 text-lg font-extrabold text-[#1e293b] font-heading">
                  {selectedNode.totalCount}
                </strong>
              </div>
              <div className="bg-white border border-[#e5e7eb] rounded-xl p-3.5">
                <span className="block text-[#6b7280] text-xs">
                  Rata-rata RSSI
                </span>
                <strong className="block mt-1 text-lg font-extrabold text-[#1e293b] font-heading">
                  {selectedNode.avgRssi} dBm
                </strong>
              </div>
              <div className="bg-white border border-[#e5e7eb] rounded-xl p-3.5">
                <span className="block text-[#6b7280] text-xs">
                  Rata-rata SNR
                </span>
                <strong className="block mt-1 text-lg font-extrabold text-[#1e293b] font-heading">
                  {selectedNode.avgSnr} dB
                </strong>
              </div>
            </div>

            <div className="bg-white border border-[#e5e7eb] rounded-xl overflow-hidden">
              <div className="w-full overflow-x-auto">
                <table className="w-full border-collapse text-left">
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
                    {selectedNode.items.map((p, index) => (
                      <tr
                        key={
                          p.id ??
                          `${selectedNode.deviceId}-${p.counter}-${
                            p.receivedAt ?? index
                          }`
                        }
                        className="border-b border-[#e5e7eb] last:border-b-0 hover:bg-[#f5f9f8] transition-colors"
                      >
                        <td className="px-3 py-3 text-xs sm:text-sm font-medium text-[#1e293b] whitespace-nowrap">
                          #{p.counter}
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
                          {formatDateTime(p.receivedAt)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
      </NodeModal>
    </>
  );
}
