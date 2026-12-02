import { useEffect, useState } from "react";
import { getPositions } from "../services/api";

const OFFLINE_THRESHOLD = 60 * 1000;

export default function DataPendaki() {
  const [nodes, setNodes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchNodes = async () => {
    try {
      const positions = await getPositions();

      // Ambil posisi terbaru dari setiap node
      const latestNodes = new Map();

      positions.forEach((position) => {
        const existing = latestNodes.get(position.deviceId);
        if (
          !existing ||
          new Date(position.receivedAt) > new Date(existing.receivedAt)
        ) {
          latestNodes.set(position.deviceId, position);
        }
      });

      setNodes(
        Array.from(latestNodes.values()).sort(
          (a, b) => new Date(b.receivedAt) - new Date(a.receivedAt)
        )
      );

      setError("");
    } catch (err) {
      setError(err.message || "Gagal mengambil data node.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNodes();
    const interval = setInterval(fetchNodes, 5000);
    return () => clearInterval(interval);
  }, []);

  const getNodeStatus = (receivedAt) => {
    const lastReceived = new Date(receivedAt).getTime();
    const now = Date.now();
    return now - lastReceived < OFFLINE_THRESHOLD ? "online" : "offline";
  };

  const formatLastSeen = (receivedAt) => {
    return new Date(receivedAt).toLocaleString("id-ID", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    });
  };

  const onlineCount = nodes.filter(
    (node) => getNodeStatus(node.receivedAt) === "online"
  ).length;

  return (
    <div className="bg-white border border-[#e5e7eb] rounded-xl p-4 sm:p-6 overflow-hidden">
      {/* Header Section */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6 pb-4 border-b border-[#e5e7eb]">
        <div>
          <h2 className="m-0 mb-1.5 text-lg sm:text-xl font-bold text-[#1e293b]">
            Data Pendaki
          </h2>
          <p className="m-0 text-[#718096] text-xs sm:text-[13px]">
            Daftar node LoRa yang terdeteksi oleh gateway.
          </p>
        </div>
        <button
          type="button"
          className="self-start sm:self-auto bg-[#172331] hover:bg-[#2c414f] text-white border-0 px-4 py-2.5 rounded-lg text-[13px] font-semibold transition-colors"
          onClick={fetchNodes}
        >
          Refresh
        </button>
      </div>

      {/* Summary Section */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4 mb-6">
        <div className="bg-white border border-[#e5e7eb] rounded-xl p-4 sm:p-5 flex flex-col gap-2">
          <span className="text-[#6b7280] text-xs sm:text-sm">Total Node</span>
          <strong className="text-2xl font-extrabold text-[#1e293b] font-heading">
            {nodes.length}
          </strong>
        </div>
        <div className="bg-white border border-[#e5e7eb] rounded-xl p-4 sm:p-5 flex flex-col gap-2">
          <span className="text-[#6b7280] text-xs sm:text-sm">Online</span>
          <strong className="text-2xl font-extrabold text-[#10b981] font-heading">
            {onlineCount}
          </strong>
        </div>
        <div className="bg-white border border-[#e5e7eb] rounded-xl p-4 sm:p-5 flex flex-col gap-2">
          <span className="text-[#6b7280] text-xs sm:text-sm">Offline</span>
          <strong className="text-2xl font-extrabold text-[#ef4444] font-heading">
            {nodes.length - onlineCount}
          </strong>
        </div>
      </div>

      {/* Content Section */}
      {loading ? (
        <p className="text-[#718096] text-sm">Memuat data node...</p>
      ) : error ? (
        <div className="bg-[#fef2f2] text-[#991b1b] p-4 rounded-lg border border-[#f87171] text-center text-sm">
          {error}
        </div>
      ) : nodes.length === 0 ? (
        <div className="min-h-[260px] flex flex-col items-center justify-center text-center py-10 px-5">
          <div className="w-14 h-14 flex items-center justify-center rounded-[14px] bg-[#edf2f7] text-[#64748b] text-[28px] mb-4">
            <span>♧</span>
          </div>
          <h2 className="m-0 mb-2.5 text-[#1e293b] text-lg sm:text-[22px] font-bold">
            Belum Ada Node Terdeteksi
          </h2>
          <p className="m-0 text-[#718096] text-xs sm:text-sm max-w-md">
            Node akan muncul otomatis setelah mengirim paket LoRa dan datanya
            diterima backend.
          </p>
        </div>
      ) : (
        <div className="w-full overflow-x-auto">
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="bg-[#f8fafc] border-b border-[#e5e7eb]">
                <th className="px-3 py-3 text-xs font-semibold text-[#64748b] whitespace-nowrap">
                  Device ID
                </th>
                <th className="px-3 py-3 text-xs font-semibold text-[#64748b] whitespace-nowrap">
                  Status
                </th>
                <th className="px-3 py-3 text-xs font-semibold text-[#64748b] whitespace-nowrap">
                  GPS
                </th>
                <th className="px-3 py-3 text-xs font-semibold text-[#64748b] whitespace-nowrap">
                  RSSI
                </th>
                <th className="px-3 py-3 text-xs font-semibold text-[#64748b] whitespace-nowrap">
                  SNR
                </th>
                <th className="px-3 py-3 text-xs font-semibold text-[#64748b] whitespace-nowrap">
                  Terakhir Diterima
                </th>
              </tr>
            </thead>
            <tbody>
              {nodes.map((node) => {
                const status = getNodeStatus(node.receivedAt);

                return (
                  <tr
                    key={node.deviceId}
                    className="border-b border-[#e5e7eb] hover:bg-[#f5f9f8] transition-colors"
                  >
                    <td className="px-3 py-3 text-xs sm:text-sm whitespace-nowrap">
                      <strong className="text-[#1e293b]">
                        {node.deviceId}
                      </strong>
                    </td>
                    <td className="px-3 py-3 text-xs sm:text-sm whitespace-nowrap">
                      <span
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold ${
                          status === "online"
                            ? "bg-[#d1fae5] text-[#065f46]"
                            : "bg-[#fee2e2] text-[#991b1b]"
                        }`}
                      >
                        <span className="w-1.5 h-1.5 rounded-full bg-current" />
                        {status === "online" ? "Online" : "Offline"}
                      </span>
                    </td>
                    <td className="px-3 py-3 text-xs sm:text-sm text-[#475569] whitespace-nowrap">
                      {node.status === "FIX" ? "GPS Fix" : "No Fix"}
                    </td>
                    <td className="px-3 py-3 text-xs sm:text-sm text-[#475569] whitespace-nowrap">
                      {node.rssi} dBm
                    </td>
                    <td className="px-3 py-3 text-xs sm:text-sm text-[#475569] whitespace-nowrap">
                      {node.snr} dB
                    </td>
                    <td className="px-3 py-3 text-xs sm:text-sm text-[#475569] whitespace-nowrap">
                      {formatLastSeen(node.receivedAt)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
