export default function Riwayat({ positions = [], loading, error }) {
  // 1. Sortir data berdasarkan receivedAt terbaru
  const history = [...positions].sort(
    (a, b) =>
      new Date(b.receivedAt || 0) -
      new Date(a.receivedAt || 0)
  );

  // 2. Handle state loading dan error
  if (loading) {
    return (
      <div className="content-card history-card">
        <p style={{ color: "#718096", fontSize: "14px" }}>Memuat riwayat posisi...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="content-card history-card">
        <div className="node-error">{error}</div>
      </div>
    );
  }

  return (
    <div className="content-card history-card">
      <div className="history-header">
        <div>
          <h3>Riwayat Perjalanan</h3>
          <p>Rekaman posisi GPS yang diterima dan tersimpan di database.</p>
        </div>
        <span className="history-total">
          {/* 3. Gunakan history.length, bukan positions.length */}
          {history.length} Rekaman
        </span>
      </div>

      {history.length === 0 ? (
        <div className="history-empty">
          Belum ada riwayat posisi.
        </div>
      ) : (
        <div className="history-list">
          {/* 4. Map menggunakan variabel 'history' yang sudah disortir */}
          {history.map((item) => (
            <div className="history-item" key={item.id ?? item.counter}>
              <div className="history-item-top">
                <div className="history-counter">
                  <span className="history-location-icon">⌖</span>
                  <strong>Paket #{item.counter}</strong>
                </div>

                <span
                  className={`gps-badge ${
                    item.status === "FIX" ? "gps-fix" : "gps-nofix"
                  }`}
                >
                  {item.status}
                </span>
              </div>

              <div className="history-coordinates">
                <div>
                  <span>Latitude</span>
                  {/* 5. Format desimal agar rapi (6 angka di belakang koma) */}
                  <strong>
                    {item.status === "FIX" ? Number(item.latitude).toFixed(6) : "-"}
                  </strong>
                </div>
                <div>
                  <span>Longitude</span>
                  <strong>
                    {item.status === "FIX" ? Number(item.longitude).toFixed(6) : "-"}
                  </strong>
                </div>
                <div>
                  <span>Ketinggian</span>
                  <strong>
                    {item.status === "FIX" ? `${Number(item.altitude).toFixed(1)} m` : "-"}
                  </strong>
                </div>
              </div>

              <div className="history-time">
                <span>Waktu diterima</span>
                <strong>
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