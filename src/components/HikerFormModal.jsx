import { useState } from "react";
import NodeModal from "./NodeModal";

function buildInitialForm(deviceId, initialHiker) {
  if (initialHiker) {
    return {
      deviceId: initialHiker.deviceId ?? deviceId ?? "",
      name: initialHiker.name ?? "",
      address: initialHiker.address ?? "",
      phone: initialHiker.phone ?? "",
      gender: initialHiker.gender ?? "MALE",
      emergencyContact: initialHiker.emergencyContact ?? "",
      status: initialHiker.status ?? "aktif",
    };
  }

  return {
    deviceId: deviceId ?? "",
    name: "",
    address: "",
    phone: "",
    gender: "MALE",
    emergencyContact: "",
    status: "aktif",
  };
}

function HikerFormContent({
  onClose,
  onSubmit,
  deviceId,
  lockDeviceId,
  initialHiker,
}) {
  const [form, setForm] = useState(() =>
    buildInitialForm(deviceId, initialHiker)
  );
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const isEditMode = Boolean(initialHiker);

  const handleChange = (field) => (event) => {
    setForm((prev) => ({
      ...prev,
      [field]: event.target.value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");

    const payload = {
      deviceId: form.deviceId.trim(),
      name: form.name.trim(),
      address: form.address.trim(),
      phone: form.phone.trim(),
      gender: form.gender,
      emergencyContact: form.emergencyContact.trim(),
      status: form.status,
    };

    if (!payload.deviceId) {
      setError("Device ID node wajib diisi.");
      return;
    }

    if (
      !payload.name ||
      !payload.address ||
      !payload.phone ||
      !payload.emergencyContact
    ) {
      setError("Semua data pendaki wajib diisi.");
      return;
    }

    setSubmitting(true);
    try {
      await onSubmit(payload);
      onClose();
    } catch (err) {
      setError(err.message || "Gagal menyimpan data pendaki.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <NodeModal
      isOpen
      onClose={onClose}
      titleId="modal-hiker-form-title"
      icon="♧"
      title={isEditMode ? "Edit Data Pendaki" : "Set Data Pendaki"}
      subtitle={
        lockDeviceId && form.deviceId
          ? `Node perangkat: ${form.deviceId}`
          : "Isi biodata pendaki yang membawa node LoRa."
      }
      footer={
        <>
          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            className="px-4 py-2 rounded-lg border border-[#e2e8f0] bg-white hover:bg-slate-50 text-[#475569] text-xs sm:text-[13px] font-semibold transition-colors disabled:opacity-60"
          >
            Batal
          </button>
          <button
            type="submit"
            form="hiker-node-form"
            disabled={submitting}
            className="px-4 py-2 rounded-lg bg-[#172331] hover:bg-[#2c414f] text-white text-xs sm:text-[13px] font-semibold transition-colors disabled:opacity-60"
          >
            {submitting
              ? "Menyimpan..."
              : isEditMode
                ? "Simpan Perubahan"
                : "Simpan Data Pendaki"}
          </button>
        </>
      }
    >
      <form id="hiker-node-form" onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="bg-[#fef2f2] text-[#991b1b] px-4 py-3 rounded-lg border border-[#f87171] text-xs sm:text-sm">
            {error}
          </div>
        )}

        <div className="bg-white border border-[#e5e7eb] rounded-xl p-4 sm:p-5 space-y-4">
          <div>
            <label
              htmlFor="hiker-device-id"
              className="block text-xs font-semibold text-[#334155] mb-1.5"
            >
              Device ID Node
            </label>
            <input
              id="hiker-device-id"
              type="text"
              maxLength={50}
              required
              readOnly={lockDeviceId}
              value={form.deviceId}
              onChange={handleChange("deviceId")}
              placeholder="Contoh: NODE-001"
              className={`w-full px-3.5 py-2.5 rounded-lg border border-[#dbe2ea] text-sm text-[#1e293b] focus:outline-none focus:ring-2 focus:ring-[#7bb9aa] ${
                lockDeviceId
                  ? "bg-[#f8fafc] text-[#64748b] cursor-not-allowed"
                  : "bg-white"
              }`}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="hiker-name"
                className="block text-xs font-semibold text-[#334155] mb-1.5"
              >
                Nama Pendaki
              </label>
              <input
                id="hiker-name"
                type="text"
                maxLength={100}
                required
                value={form.name}
                onChange={handleChange("name")}
                placeholder="Nama lengkap pendaki"
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#dbe2ea] bg-white text-sm text-[#1e293b] focus:outline-none focus:ring-2 focus:ring-[#7bb9aa]"
              />
            </div>

            <div>
              <label
                htmlFor="hiker-gender"
                className="block text-xs font-semibold text-[#334155] mb-1.5"
              >
                Jenis Kelamin
              </label>
              <select
                id="hiker-gender"
                value={form.gender}
                onChange={handleChange("gender")}
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#dbe2ea] bg-white text-sm text-[#1e293b] focus:outline-none focus:ring-2 focus:ring-[#7bb9aa]"
              >
                <option value="MALE">Laki-laki</option>
                <option value="FEMALE">Perempuan</option>
              </select>
            </div>
          </div>

          <div>
            <label
              htmlFor="hiker-address"
              className="block text-xs font-semibold text-[#334155] mb-1.5"
            >
              Alamat
            </label>
            <input
              id="hiker-address"
              type="text"
              maxLength={100}
              required
              value={form.address}
              onChange={handleChange("address")}
              placeholder="Alamat asal pendaki"
              className="w-full px-3.5 py-2.5 rounded-lg border border-[#dbe2ea] bg-white text-sm text-[#1e293b] focus:outline-none focus:ring-2 focus:ring-[#7bb9aa]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="hiker-phone"
                className="block text-xs font-semibold text-[#334155] mb-1.5"
              >
                No. Telepon
              </label>
              <input
                id="hiker-phone"
                type="tel"
                maxLength={20}
                required
                value={form.phone}
                onChange={handleChange("phone")}
                placeholder="08xxxxxxxxxx"
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#dbe2ea] bg-white text-sm text-[#1e293b] focus:outline-none focus:ring-2 focus:ring-[#7bb9aa]"
              />
            </div>

            <div>
              <label
                htmlFor="hiker-emergency"
                className="block text-xs font-semibold text-[#334155] mb-1.5"
              >
                Kontak Darurat
              </label>
              <input
                id="hiker-emergency"
                type="tel"
                maxLength={20}
                required
                value={form.emergencyContact}
                onChange={handleChange("emergencyContact")}
                placeholder="No. keluarga / kerabat"
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#dbe2ea] bg-white text-sm text-[#1e293b] focus:outline-none focus:ring-2 focus:ring-[#7bb9aa]"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="hiker-status"
              className="block text-xs font-semibold text-[#334155] mb-1.5"
            >
              Status Pendakian
            </label>
            <select
              id="hiker-status"
              value={form.status}
              onChange={handleChange("status")}
              className="w-full px-3.5 py-2.5 rounded-lg border border-[#dbe2ea] bg-white text-sm text-[#1e293b] focus:outline-none focus:ring-2 focus:ring-[#7bb9aa]"
            >
              <option value="aktif">Aktif</option>
              <option value="selesai">Selesai</option>
              <option value="nonaktif">Nonaktif</option>
            </select>
          </div>
        </div>
      </form>
    </NodeModal>
  );
}

export default function HikerFormModal({
  isOpen,
  onClose,
  onSubmit,
  deviceId = "",
  lockDeviceId = false,
  initialHiker = null,
}) {
  if (!isOpen) return null;

  return (
    <HikerFormContent
      key={`${deviceId}-${initialHiker?.id ?? "new"}`}
      onClose={onClose}
      onSubmit={onSubmit}
      deviceId={deviceId}
      lockDeviceId={lockDeviceId}
      initialHiker={initialHiker}
    />
  );
}
