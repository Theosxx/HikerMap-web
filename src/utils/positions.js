/**
 * Memformat tanggal ISO menjadi string waktu lokal Indonesia.
 */
export function formatDateTime(value) {
  if (!value) return "-";
  return new Date(value).toLocaleString("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
}

/**
 * Mengelompokkan daftar posisi berdasarkan deviceId dari waktu terbaru ke terlama.
 */
export function groupPositionsByNode(positions = []) {
  const map = new Map();

  const sortedPositions = [...positions].sort(
    (a, b) => new Date(b.receivedAt || 0) - new Date(a.receivedAt || 0)
  );

  sortedPositions.forEach((item) => {
    const nodeId = item.deviceId || "Tidak Diketahui";
    if (!map.has(nodeId)) {
      map.set(nodeId, []);
    }
    map.get(nodeId).push(item);
  });

  return Array.from(map.entries()).map(([deviceId, items]) => ({
    deviceId,
    items,
    latest: items[0],
    totalCount: items.length,
    fixCount: items.filter((item) => item.status === "FIX").length,
  }));
}
