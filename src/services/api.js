const API_URL = import.meta.env.VITE_API_URL;

async function requestApi(path, options = {}) {
  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      "ngrok-skip-browser-warning": "true",
      ...(options.body ? { "Content-Type": "application/json" } : {}),
      ...options.headers,
    },
  });

  const result = await response.json().catch(() => null);

  if (!response.ok) {
    const fieldErrors = result?.errors
      ? Object.values(result.errors).flat().join(", ")
      : "";
    throw new Error(
      fieldErrors || result?.message || `Permintaan gagal: ${response.status}`
    );
  }

  return result;
}

export async function getPositions() {
  const result = await requestApi("/api/positions");

  if (!Array.isArray(result?.data)) {
    throw new Error("Respons API bukan daftar posisi.");
  }

  return result.data;
}

export async function getHikers() {
  const result = await requestApi("/api/hikers");

  if (!Array.isArray(result?.data)) {
    throw new Error("Respons API bukan daftar pendaki.");
  }

  return result.data;
}

export async function createHiker(payload) {
  const result = await requestApi("/api/hikers", {
    method: "POST",
    body: JSON.stringify(payload),
  });

  return result?.data;
}

export async function updateHiker(id, payload) {
  const result = await requestApi(`/api/hikers/${id}`, {
    method: "PUT",
    body: JSON.stringify(payload),
  });

  return result?.data;
}

export async function deleteHiker(id) {
  const result = await requestApi(`/api/hikers/${id}`, {
    method: "DELETE",
  });

  return result?.data;
}
