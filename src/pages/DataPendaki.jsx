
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
          new Date(position.receivedAt) >
            new Date(existing.receivedAt)
        ) {
          latestNodes.set(position.deviceId, position);
        }
      });

      setNodes(
        Array.from(latestNodes.values()).sort(
          (a, b) =>
            new Date(b.receivedAt) -
            new Date(a.receivedAt)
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

    return now - lastReceived < OFFLINE_THRESHOLD
      ? "online"
      : "offline";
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
    <div className="content-card">
      <div className="data-pendaki-header">
        <div>
          <h2>Data Pendaki</h2>
          <p>Daftar node LoRa yang terdeteksi oleh gateway.</p>
        </div>

        <button
          className="refresh-button"
          onClick={fetchNodes}
        >
          Refresh
        </button>
      </div>

      <div className="node-summary">
        <div className="node-summary-item">
          <span>Total Node</span>
          <strong>{nodes.length}</strong>
        </div>

        <div className="node-summary-item">
          <span>Online</span>
          <strong className="online-text">{onlineCount}</strong>
        </div>

        <div className="node-summary-item">
          <span>Offline</span>
          <strong className="offline-text">
            {nodes.length - onlineCount}
          </strong>
        </div>
      </div>

      {loading ? (
        <p>Memuat data node...</p>
      ) : error ? (
        <div className="node-error">{error}</div>
      ) : nodes.length === 0 ? (
        <div className="empty-page">
          <div className="empty-page-icon">
            <span>♧</span>
          </div>

          <h3>Belum Ada Node Terdeteksi</h3>
          <p>
            Node akan muncul otomatis setelah mengirim
            paket LoRa dan datanya diterima backend.
          </p>
        </div>
      ) : (
        <div className="node-table-wrapper">
          <table className="node-table">
            <thead>
              <tr>
                <th>Device ID</th>
                <th>Status</th>
                <th>GPS</th>
                <th>RSSI</th>
                <th>SNR</th>
                <th>Terakhir Diterima</th>
              </tr>
            </thead>

            <tbody>
              {nodes.map((node) => {
                const status = getNodeStatus(node.receivedAt);

                return (
                  <tr key={node.deviceId}>
                    <td>
                      <strong>{node.deviceId}</strong>
                    </td>

                    <td>
                      <span
                        className={`node-status ${status}`}
                      >
                        <span className="status-dot"></span>
                        {status === "online" ? "Online" : "Offline"}
                      </span>
                    </td>

                    <td>
                      {node.status === "FIX"
                        ? "GPS Fix"
                        : "No Fix"}
                    </td>

                    <td>{node.rssi} dBm</td>

                    <td>{node.snr} dB</td>

                    <td>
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
