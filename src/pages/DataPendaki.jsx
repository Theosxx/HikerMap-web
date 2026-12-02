import { useCallback, useEffect, useState } from "react";
import HikerFormModal from "../components/HikerFormModal";
import NodeModal from "../components/NodeModal";
import {
  createHiker,
  deleteHiker,
  getHikers,
  getPositions,
  updateHiker,
} from "../services/api";

const OFFLINE_THRESHOLD = 60 * 1000;

const HIKER_STATUS_STYLES = {
  aktif: "bg-[#e6f5ed] text-[#218354]",
  selesai: "bg-[#edf3f8] text-[#315d7c]",
  nonaktif: "bg-slate-100 text-slate-600",
};

const GENDER_LABELS = {
  MALE: "Laki-laki",
  FEMALE: "Perempuan",
};

function getNodeStatus(receivedAt) {
  if (!receivedAt) return "offline";
  const lastReceived = new Date(receivedAt).getTime();
  return Date.now() - lastReceived < OFFLINE_THRESHOLD ? "online" : "offline";
}

function formatLastSeen(receivedAt) {
  if (!receivedAt) return "-";
  return new Date(receivedAt).toLocaleString("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
}

function buildNodeList(positions, hikers) {
  const latestPositions = new Map();
  positions.forEach((position) => {
    const existing = latestPositions.get(position.deviceId);
    if (
      !existing ||
      new Date(position.receivedAt) > new Date(existing.receivedAt)
    ) {
      latestPositions.set(position.deviceId, position);
    }
  });

  const hikersByDevice = new Map();
  hikers.forEach((hiker) => {
    if (hiker.deviceId) {
      hikersByDevice.set(hiker.deviceId, hiker);
    }
  });

  const allDeviceIds = new Set([
    ...latestPositions.keys(),
    ...hikersByDevice.keys(),
  ]);

  return Array.from(allDeviceIds)
    .map((deviceId) => ({
      deviceId,
      position: latestPositions.get(deviceId) || null,
      hiker: hikersByDevice.get(deviceId) || null,
    }))
    .sort((a, b) => {
      const timeA = a.position?.receivedAt
        ? new Date(a.position.receivedAt).getTime()
        : 0;
      const timeB = b.position?.receivedAt
        ? new Date(b.position.receivedAt).getTime()
        : 0;
      if (timeB !== timeA) return timeB - timeA;
      return a.deviceId.localeCompare(b.deviceId);
    });
}

export default function DataPendaki() {
  const [nodes, setNodes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [feedback, setFeedback] = useState("");

  const [formState, setFormState] = useState({
    isOpen: false,
    deviceId: "",
    lockDeviceId: false,
    hiker: null,
  });

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState("");

  const fetchNodes = useCallback(async () => {
    try {
      const [positions, hikers] = await Promise.all([
        getPositions(),
        getHikers(),
      ]);

      setNodes(buildNodeList(positions, hikers));
      setError("");
    } catch (err) {
      setError(err.message || "Gagal mengambil data node dan pendaki.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;

    const load = async () => {
      try {
        const [positions, hikers] = await Promise.all([
          getPositions(),
          getHikers(),
        ]);

        if (!active) return;
        setNodes(buildNodeList(positions, hikers));
        setError("");
      } catch (err) {
        if (!active) return;
        setError(err.message || "Gagal mengambil data node dan pendaki.");
      } finally {
        if (active) setLoading(false);
      }
    };

    void load();
    const interval = setInterval(load, 5000);
    return () => {
      active = false;
      clearInterval(interval);
    };
  }, []);

  const openSetModal = (deviceId = "", lockDeviceId = false) => {
    setFeedback("");
    setFormState({
      isOpen: true,
      deviceId,
      lockDeviceId,
      hiker: null,
    });
  };

  const openEditModal = (node) => {
    setFeedback("");
    setFormState({
      isOpen: true,
      deviceId: node.deviceId,
      lockDeviceId: true,
      hiker: node.hiker,
    });
  };

  const closeFormModal = () => {
    setFormState((prev) => ({ ...prev, isOpen: false }));
  };

  const handleSaveHiker = async (payload) => {
    if (formState.hiker) {
      await updateHiker(formState.hiker.id, payload);
      setFeedback(
        `Data pendaki pada node ${payload.deviceId} berhasil diperbarui.`
      );
    } else {
      await createHiker(payload);
      setFeedback(
        `Data pendaki untuk node ${payload.deviceId} berhasil disimpan.`
      );
    }

    await fetchNodes();
  };

  const openDeleteModal = (node) => {
    setDeleteError("");
    setDeleteTarget(node);
  };

  const closeDeleteModal = () => {
    if (deleting) return;
    setDeleteTarget(null);
    setDeleteError("");
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget?.hiker) return;

    setDeleting(true);
    setDeleteError("");
    try {
      await deleteHiker(deleteTarget.hiker.id);
      const removedDevice = deleteTarget.deviceId;
      setDeleteTarget(null);
      setFeedback(
        `Data pendaki pada node ${removedDevice} berhasil dihapus. Node siap diisi data baru.`
      );
      await fetchNodes();
    } catch (err) {
      setDeleteError(err.message || "Gagal menghapus data pendaki.");
    } finally {
      setDeleting(false);
    }
  };

  const onlineCount = nodes.filter(
    (node) => getNodeStatus(node.position?.receivedAt) === "online"
  ).length;
  const assignedCount = nodes.filter((node) => Boolean(node.hiker)).length;

  return (
    <>
      <div className="bg-white border border-[#e5e7eb] rounded-xl p-4 sm:p-6 overflow-hidden">
        {/* Header Section */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6 pb-4 border-b border-[#e5e7eb]">
          <div>
            <h2 className="m-0 mb-1.5 text-lg sm:text-xl font-bold text-[#1e293b]">
              Data Pendaki
            </h2>
            <p className="m-0 text-[#718096] text-xs sm:text-[13px]">
              Kelola biodata pendaki untuk setiap node LoRa. Hapus data pendaki
              setelah pendakian selesai agar node dapat dipakai kembali.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto">
            <button
              type="button"
              onClick={() => openSetModal("", false)}
              className="bg-[#23785d] hover:bg-[#1b5e49] text-white border-0 px-4 py-2.5 rounded-lg text-[13px] font-semibold transition-colors"
            >
              + Set Pendaki Node
            </button>
            <button
              type="button"
              className="bg-[#172331] hover:bg-[#2c414f] text-white border-0 px-4 py-2.5 rounded-lg text-[13px] font-semibold transition-colors"
              onClick={fetchNodes}
            >
              Refresh
            </button>
          </div>
        </div>

        {/* Summary Section */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mb-6">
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
          <div className="bg-white border border-[#e5e7eb] rounded-xl p-4 sm:p-5 flex flex-col gap-2">
            <span className="text-[#6b7280] text-xs sm:text-sm">
              Pendaki Terdaftar
            </span>
            <strong className="text-2xl font-extrabold text-[#315d7c] font-heading">
              {assignedCount}
            </strong>
          </div>
        </div>

        {feedback && (
          <div className="mb-5 flex items-center justify-between gap-3 bg-[#e6f5ed] text-[#065f46] px-4 py-3 rounded-lg border border-[#a7f3d0] text-xs sm:text-sm">
            <span>{feedback}</span>
            <button
              type="button"
              onClick={() => setFeedback("")}
              className="text-[#065f46] hover:opacity-75 font-bold px-1.5"
              aria-label="Tutup notifikasi"
            >
              ✕
            </button>
          </div>
        )}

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
            <p className="m-0 mb-5 text-[#718096] text-xs sm:text-sm max-w-md">
              Node akan muncul otomatis setelah mengirim paket LoRa, atau Anda
              dapat langsung mengatur data pendaki untuk node tertentu.
            </p>
            <button
              type="button"
              onClick={() => openSetModal("", false)}
              className="bg-[#23785d] hover:bg-[#1b5e49] text-white px-4 py-2.5 rounded-lg text-xs sm:text-[13px] font-semibold transition-colors"
            >
              + Set Pendaki Node
            </button>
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
                    Status Node
                  </th>
                  <th className="px-3 py-3 text-xs font-semibold text-[#64748b] whitespace-nowrap">
                    Data Pendaki
                  </th>
                  <th className="px-3 py-3 text-xs font-semibold text-[#64748b] whitespace-nowrap">
                    GPS & Sinyal
                  </th>
                  <th className="px-3 py-3 text-xs font-semibold text-[#64748b] whitespace-nowrap">
                    Terakhir Diterima
                  </th>
                  <th className="px-3 py-3 text-xs font-semibold text-[#64748b] whitespace-nowrap text-right">
                    Aksi
                  </th>
                </tr>
              </thead>
              <tbody>
                {nodes.map((node) => {
                  const { deviceId, position, hiker } = node;
                  const nodeStatus = getNodeStatus(position?.receivedAt);
                  const hikerStatusClass =
                    HIKER_STATUS_STYLES[hiker?.status] ||
                    HIKER_STATUS_STYLES.nonaktif;

                  return (
                    <tr
                      key={deviceId}
                      className="border-b border-[#e5e7eb] hover:bg-[#f5f9f8] transition-colors align-top"
                    >
                      <td className="px-3 py-3.5 text-xs sm:text-sm whitespace-nowrap">
                        <strong className="text-[#1e293b]">{deviceId}</strong>
                      </td>

                      <td className="px-3 py-3.5 text-xs sm:text-sm whitespace-nowrap">
                        {position ? (
                          <span
                            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold ${
                              nodeStatus === "online"
                                ? "bg-[#d1fae5] text-[#065f46]"
                                : "bg-[#fee2e2] text-[#991b1b]"
                            }`}
                          >
                            <span className="w-1.5 h-1.5 rounded-full bg-current" />
                            {nodeStatus === "online" ? "Online" : "Offline"}
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-slate-100 text-slate-600">
                            Belum ada paket
                          </span>
                        )}
                      </td>

                      <td className="px-3 py-3.5 text-xs sm:text-sm min-w-[240px]">
                        {hiker ? (
                          <div className="space-y-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <strong className="text-[#1e293b]">
                                {hiker.name}
                              </strong>
                              <span
                                className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${hikerStatusClass}`}
                              >
                                {hiker.status}
                              </span>
                            </div>
                            <div className="text-xs text-[#64748b] space-y-0.5">
                              <div>
                                {GENDER_LABELS[hiker.gender] || hiker.gender} •{" "}
                                {hiker.phone}
                              </div>
                              <div className="truncate max-w-[280px]">
                                Alamat: {hiker.address}
                              </div>
                              <div>Darurat: {hiker.emergencyContact}</div>
                            </div>
                          </div>
                        ) : (
                          <span className="text-xs italic text-[#94a3b8]">
                            Belum ada data pendaki
                          </span>
                        )}
                      </td>

                      <td className="px-3 py-3.5 text-xs text-[#475569] whitespace-nowrap">
                        {position ? (
                          <div className="space-y-0.5">
                            <div className="font-medium text-[#334155]">
                              {position.status === "FIX" ? "GPS Fix" : "No Fix"}
                            </div>
                            <div className="text-[#64748b]">
                              RSSI {position.rssi} dBm • SNR {position.snr} dB
                            </div>
                          </div>
                        ) : (
                          <span className="text-[#94a3b8]">-</span>
                        )}
                      </td>

                      <td className="px-3 py-3.5 text-xs text-[#475569] whitespace-nowrap">
                        {formatLastSeen(position?.receivedAt)}
                      </td>

                      <td className="px-3 py-3.5 text-xs whitespace-nowrap text-right">
                        {hiker ? (
                          <div className="inline-flex items-center justify-end gap-2">
                            <button
                              type="button"
                              onClick={() => openEditModal(node)}
                              className="px-3 py-1.5 rounded-lg border border-[#dbe2ea] bg-white hover:bg-slate-50 text-[#334155] font-semibold transition-colors"
                            >
                              Edit
                            </button>
                            <button
                              type="button"
                              onClick={() => openDeleteModal(node)}
                              className="px-3 py-1.5 rounded-lg border border-[#fecaca] bg-[#fef2f2] hover:bg-[#fee2e2] text-[#b91c1c] font-semibold transition-colors"
                            >
                              Hapus
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => openSetModal(deviceId, true)}
                            className="px-3.5 py-1.5 rounded-lg bg-[#23785d] hover:bg-[#1b5e49] text-white font-semibold transition-colors"
                          >
                            Set Pendaki
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <HikerFormModal
        isOpen={formState.isOpen}
        onClose={closeFormModal}
        onSubmit={handleSaveHiker}
        deviceId={formState.deviceId}
        lockDeviceId={formState.lockDeviceId}
        initialHiker={formState.hiker}
      />

      <NodeModal
        isOpen={Boolean(deleteTarget)}
        onClose={closeDeleteModal}
        titleId="modal-delete-hiker-title"
        icon="!"
        title="Hapus Data Pendaki"
        subtitle={
          deleteTarget ? `Node perangkat: ${deleteTarget.deviceId}` : ""
        }
        footer={
          <>
            <button
              type="button"
              onClick={closeDeleteModal}
              disabled={deleting}
              className="px-4 py-2 rounded-lg border border-[#e2e8f0] bg-white hover:bg-slate-50 text-[#475569] text-xs sm:text-[13px] font-semibold transition-colors disabled:opacity-60"
            >
              Batal
            </button>
            <button
              type="button"
              onClick={handleConfirmDelete}
              disabled={deleting}
              className="px-4 py-2 rounded-lg bg-[#dc2626] hover:bg-[#b91c1c] text-white text-xs sm:text-[13px] font-semibold transition-colors disabled:opacity-60"
            >
              {deleting ? "Menghapus..." : "Ya, Hapus Data"}
            </button>
          </>
        }
      >
        {deleteTarget?.hiker && (
          <div className="space-y-4">
            {deleteError && (
              <div className="bg-[#fef2f2] text-[#991b1b] px-4 py-3 rounded-lg border border-[#f87171] text-xs sm:text-sm">
                {deleteError}
              </div>
            )}

            <div className="bg-white border border-[#e5e7eb] rounded-xl p-4 sm:p-5 text-sm text-[#334155] space-y-2">
              <p className="m-0">
                Yakin ingin menghapus data pendaki{" "}
                <strong className="text-[#1e293b]">
                  {deleteTarget.hiker.name}
                </strong>{" "}
                dari node{" "}
                <strong className="text-[#1e293b]">
                  {deleteTarget.deviceId}
                </strong>
                ?
              </p>
              <p className="m-0 text-xs text-[#64748b]">
                Setelah dihapus, node ini akan kosong sehingga Anda dapat
                mengisi data pendaki baru.
              </p>
            </div>
          </div>
        )}
      </NodeModal>
    </>
  );
}
