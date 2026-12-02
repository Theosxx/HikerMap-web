import { useMemo, useState } from "react";
import NodeModal from "../components/NodeModal";
import { formatDateTime, groupPositionsByNode } from "../utils/positions";

export default function Riwayat({ positions = [], loading, error }) {
  const [selectedNodeId, setSelectedNodeId] = useState(null);
  const [statusFilter, setStatusFilter] = useState("ALL");

  const nodeGroups = useMemo(
    () => groupPositionsByNode(positions),
    [positions]
  );

  const selectedNode = useMemo(
    () =>
      nodeGroups.find((group) => group.deviceId === selectedNodeId) || null,
    [nodeGroups, selectedNodeId]
  );

  const filteredModalItems = useMemo(() => {
    if (!selectedNode) return [];
    if (statusFilter === "FIX") {
      return selectedNode.items.filter((item) => item.status === "FIX");
    }
    return selectedNode.items;
  }, [selectedNode, statusFilter]);

  const openNodeModal = (deviceId) => {
    setStatusFilter("ALL");
    setSelectedNodeId(deviceId);
  };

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
    <>
      <div className="bg-white border border-[#e5e7eb] rounded-xl p-4 sm:p-6 overflow-hidden">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 sm:gap-4 mb-5 sm:mb-6">
          <div>
            <h3 className="m-0 mb-1.5 text-[#1e293b] text-lg sm:text-xl font-bold">
              Riwayat Perjalanan
            </h3>
            <p className="m-0 text-[#718096] text-xs sm:text-[13px]">
              Pilih node pendaki untuk membuka detail riwayat perjalanan GPS.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto">
            <span className="bg-[#edf3f8] text-[#315d7c] px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap">
              {nodeGroups.length} Node
            </span>
            <span className="bg-[#edf5f3] text-[#39816f] px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap">
              {positions.length} Total Rekaman
            </span>
          </div>
        </div>

        {nodeGroups.length === 0 ? (
          <div className="py-11 px-4 text-center text-[#718096] text-sm">
            Belum ada riwayat posisi.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3 sm:gap-4">
            {nodeGroups.map((group) => {
              const latest = group.latest;

              return (
                <button
                  type="button"
                  key={group.deviceId}
                  onClick={() => openNodeModal(group.deviceId)}
                  className="group text-left p-4 sm:p-5 border border-[#e8edf2] rounded-xl bg-white transition-all hover:border-[#7bb9aa] hover:shadow-[0_6px_18px_rgba(30,41,59,0.06)] focus:outline-none focus:ring-2 focus:ring-[#7bb9aa]"
                >
                  <div className="flex items-start justify-between gap-3 mb-4">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="flex w-9 h-9 items-center justify-center bg-[#edf3f8] text-[#315d7c] rounded-lg text-lg shrink-0">
                        ⌖
                      </span>
                      <div className="min-w-0">
                        <strong className="block text-[#1e293b] text-sm sm:text-base truncate">
                          {group.deviceId}
                        </strong>
                        <span className="text-[#718096] text-xs">
                          {group.totalCount} rekaman • {group.fixCount} FIX
                        </span>
                      </div>
                    </div>

                    {latest && (
                      <span
                        className={`px-2.5 py-1 rounded-full text-[11px] font-bold shrink-0 ${
                          latest.status === "FIX"
                            ? "bg-[#e6f5ed] text-[#218354]"
                            : "bg-[#fff0ed] text-[#d34c3e]"
                        }`}
                      >
                        {latest.status}
                      </span>
                    )}
                  </div>

                  <div className="grid grid-cols-2 gap-3 p-3 rounded-lg bg-[#f8fafc] border border-[#edf0f4] mb-3.5">
                    <div className="min-w-0">
                      <span className="block text-[#8a98a9] text-[11px]">
                        Posisi Terakhir
                      </span>
                      <strong className="block mt-0.5 text-[#334155] text-xs truncate">
                        {latest?.status === "FIX"
                          ? `${Number(latest.latitude).toFixed(4)}, ${Number(
                              latest.longitude
                            ).toFixed(4)}`
                          : "Belum FIX"}
                      </strong>
                    </div>
                    <div>
                      <span className="block text-[#8a98a9] text-[11px]">
                        Paket Terakhir
                      </span>
                      <strong className="block mt-0.5 text-[#334155] text-xs">
                        #{latest?.counter ?? "-"}
                      </strong>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-1 text-xs">
                    <span className="text-[#718096] truncate">
                      {formatDateTime(latest?.receivedAt)}
                    </span>
                    <span className="text-[#23785d] font-semibold shrink-0 group-hover:translate-x-0.5 transition-transform">
                      Lihat Riwayat →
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
        titleId="modal-riwayat-title"
        icon="⌖"
        title={
          selectedNode ? `Riwayat Node: ${selectedNode.deviceId}` : ""
        }
        subtitle={
          selectedNode
            ? `${selectedNode.totalCount} total rekaman • ${selectedNode.fixCount} GPS FIX`
            : ""
        }
        headerExtra={
          selectedNode && (
            <div className="inline-flex p-0.5 rounded-lg bg-[#f1f5f9] border border-[#e2e8f0]">
              <button
                type="button"
                onClick={() => setStatusFilter("ALL")}
                className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors ${
                  statusFilter === "ALL"
                    ? "bg-white text-[#1e293b] shadow-xs"
                    : "text-[#64748b] hover:text-[#1e293b]"
                }`}
              >
                Semua ({selectedNode.totalCount})
              </button>
              <button
                type="button"
                onClick={() => setStatusFilter("FIX")}
                className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors ${
                  statusFilter === "FIX"
                    ? "bg-white text-[#218354] shadow-xs"
                    : "text-[#64748b] hover:text-[#1e293b]"
                }`}
              >
                FIX ({selectedNode.fixCount})
              </button>
            </div>
          )
        }
      >
        <div className="space-y-3">
          {filteredModalItems.length === 0 ? (
            <div className="py-10 text-center text-[#718096] text-sm bg-white rounded-xl border border-[#e8edf2]">
              Tidak ada rekaman dengan status GPS FIX untuk node ini.
            </div>
          ) : (
            filteredModalItems.map((item, index) => (
              <div
                className="p-4 border border-[#e8edf2] rounded-xl bg-white transition-all hover:border-[#b9d5ce]"
                key={
                  item.id ??
                  `${selectedNode.deviceId}-${item.counter}-${
                    item.receivedAt ?? index
                  }`
                }
              >
                <div className="flex items-center justify-between gap-3 mb-3.5">
                  <div className="flex items-center gap-2.5 text-[#243b53] text-sm">
                    <span className="flex w-7 h-7 items-center justify-center bg-[#edf3f8] text-[#315d7c] rounded-lg text-base shrink-0">
                      ⌖
                    </span>
                    <strong>Paket #{item.counter}</strong>
                  </div>

                  <span
                    className={`px-2.5 py-1 rounded-full text-[11px] font-bold shrink-0 ${
                      item.status === "FIX"
                        ? "bg-[#e6f5ed] text-[#218354]"
                        : "bg-[#fff0ed] text-[#d34c3e]"
                    }`}
                  >
                    {item.status}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-3">
                  <div className="flex flex-col gap-0.5">
                    <span className="text-[#8a98a9] text-[11px]">Latitude</span>
                    <strong className="text-[#334155] text-[13px] break-all">
                      {item.status === "FIX"
                        ? Number(item.latitude).toFixed(6)
                        : "-"}
                    </strong>
                  </div>
                  <div className="flex flex-col gap-0.5">
                    <span className="text-[#8a98a9] text-[11px]">
                      Longitude
                    </span>
                    <strong className="text-[#334155] text-[13px] break-all">
                      {item.status === "FIX"
                        ? Number(item.longitude).toFixed(6)
                        : "-"}
                    </strong>
                  </div>
                  <div className="flex flex-col gap-0.5">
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

                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 pt-3 border-t border-[#edf0f4] text-xs">
                  <span className="text-[#64748b]">
                    Waktu:{" "}
                    <strong className="text-[#334155]">
                      {formatDateTime(item.receivedAt)}
                    </strong>
                  </span>
                  {(item.rssi !== undefined || item.snr !== undefined) && (
                    <div className="flex items-center gap-3 text-[#64748b] shrink-0">
                      {item.rssi !== undefined && (
                        <span>
                          RSSI:{" "}
                          <strong className="text-[#334155]">
                            {item.rssi} dBm
                          </strong>
                        </span>
                      )}
                      {item.snr !== undefined && (
                        <span>
                          SNR:{" "}
                          <strong className="text-[#334155]">
                            {item.snr} dB
                          </strong>
                        </span>
                      )}
                    </div>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </NodeModal>
    </>
  );
}
