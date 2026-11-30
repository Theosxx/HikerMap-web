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
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 max-w-5xl mx-auto my-6 font-sans text-gray-800">
      {/* Header */}
      <div className="flex justify-between items-center mb-6 pb-4 border-b border-gray-200">
        <div>
          <h2 className="text-2xl font-semibold text-gray-900 mb-1">Data Pendaki</h2>
          <p className="text-sm text-gray-500">Daftar node LoRa yang terdeteksi oleh gateway.</p>
        </div>

        <button
          className="bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-2 px-5 rounded-lg transition-colors duration-200 text-sm shadow-sm"
          onClick={fetchNodes}
        >
          Refresh
        </button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <div className="flex flex-col items-center justify-center bg-gray-50 border border-gray-200 rounded-lg p-4 gap-2">
          <span className="text-xs font-medium text-gray-500 uppercase tracking-wider">
            Total Node
          </span>
          <strong className="text-3xl font-bold text-gray-900">{nodes.length}</strong>
        </div>

        <div className="flex flex-col items-center justify-center bg-gray-50 border border-gray-200 rounded-lg p-4 gap-2">
          <span className="text-xs font-medium text-gray-500 uppercase tracking-wider">
            Online
          </span>
          <strong className="text-3xl font-bold text-green-500">{onlineCount}</strong>
        </div>

        <div className="flex flex-col items-center justify-center bg-gray-50 border border-gray-200 rounded-lg p-4 gap-2">
          <span className="text-xs font-medium text-gray-500 uppercase tracking-wider">
            Offline
          </span>
          <strong className="text-3xl font-bold text-red-500">
            {nodes.length - onlineCount}
          </strong>
        </div>
      </div>

      {/* Content */}
      {loading ? (
        <p className="text-center text-gray-500 py-8">Memuat data node...</p>
      ) : error ? (
        <div className="bg-red-50 border border-red-400 text-red-700 p-4 rounded-lg text-center font-medium">
          {error}
        </div>
      ) : nodes.length === 0 ? (
        <div className="text-center py-16 px-6 text-gray-500">
          <div className="text-5xl mb-4 text-gray-400">
            <span>♧</span>
          </div>
          <h3 className="text-lg font-semibold text-gray-900 mb-2">
            Belum Ada Node Terdeteksi
          </h3>
          <p className="text-sm">
            Node akan muncul otomatis setelah mengirim paket LoRa dan datanya diterima backend.
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto border border-gray-200 rounded-lg">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr>
                <th className="bg-gray-50 py-3 px-4 text-xs font-semibold text-gray-500 uppercase tracking-wider border-b border-gray-200">Device ID</th>
                <th className="bg-gray-50 py-3 px-4 text-xs font-semibold text-gray-500 uppercase tracking-wider border-b border-gray-200">Status</th>
                <th className="bg-gray-50 py-3 px-4 text-xs font-semibold text-gray-500 uppercase tracking-wider border-b border-gray-200">GPS</th>
                <th className="bg-gray-50 py-3 px-4 text-xs font-semibold text-gray-500 uppercase tracking-wider border-b border-gray-200">RSSI</th>
                <th className="bg-gray-50 py-3 px-4 text-xs font-semibold text-gray-500 uppercase tracking-wider border-b border-gray-200">SNR</th>
                <th className="bg-gray-50 py-3 px-4 text-xs font-semibold text-gray-500 uppercase tracking-wider border-b border-gray-200">Terakhir Diterima</th>
              </tr>
            </thead>

            <tbody>
              {nodes.map((node) => {
                const status = getNodeStatus(node.receivedAt);

                return (
                  <tr key={node.deviceId} className="hover:bg-gray-50 transition-colors">
                    <td className="py-4 px-4 text-sm text-gray-700 border-b border-gray-200">
                      <strong className="text-gray-900">{node.deviceId}</strong>
                    </td>

                    <td className="py-4 px-4 text-sm text-gray-700 border-b border-gray-200">
                      <span
                        className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold ${
                          status === "online"
                            ? "bg-green-100 text-green-800"
                            : "bg-red-100 text-red-800"
                        }`}
                      >
                        <span className="w-2 h-2 rounded-full bg-current"></span>
                        {status === "online" ? "Online" : "Offline"}
                      </span>
                    </td>

                    <td className="py-4 px-4 text-sm text-gray-700 border-b border-gray-200">
                      {node.status === "FIX" ? "GPS Fix" : "No Fix"}
                    </td>

                    <td className="py-4 px-4 text-sm text-gray-700 border-b border-gray-200">
                      {node.rssi} dBm
                    </td>

                    <td className="py-4 px-4 text-sm text-gray-700 border-b border-gray-200">
                      {node.snr} dB
                    </td>

                    <td className="py-4 px-4 text-sm text-gray-700 border-b border-gray-200">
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