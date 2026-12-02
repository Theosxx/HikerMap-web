import { useEffect } from "react";
import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  Polyline,
  useMap,
} from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

const DEFAULT_CENTER = [-7.895, 112.506];

const gpsIcon = new L.Icon({
  iconUrl:
    "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  iconRetinaUrl:
    "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  shadowUrl:
    "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
});

function MapUpdater({ position }) {
  const map = useMap();

  useEffect(() => {
    if (position) {
      map.flyTo(
        [Number(position.latitude), Number(position.longitude)],
        Math.max(map.getZoom(), 14),
        { duration: 1 }
      );
    }
  }, [position, map]);

  return null;
}

export default function HikerMap({ positions = [] }) {
  // Filter hanya koordinat GPS yang valid dan berstatus FIX.
  const validPositions = positions
    .filter((p) => {
      const lat = Number(p.latitude);
      const lng = Number(p.longitude);

      return (
        p.status === "FIX" &&
        Number.isFinite(lat) &&
        Number.isFinite(lng) &&
        Math.abs(lat) <= 90 &&
        Math.abs(lng) <= 180 &&
        (lat !== 0 || lng !== 0)
      );
    })
    // Urutkan dari posisi paling lama ke terbaru.
    .sort((a, b) => {
      const timeA = new Date(a.receivedAt || 0).getTime();
      const timeB = new Date(b.receivedAt || 0).getTime();

      if (timeA !== timeB) return timeA - timeB;

      return Number(a.counter || 0) - Number(b.counter || 0);
    });

  // Ambil posisi GPS terbaru.
  const latestPosition =
    validPositions.length > 0
      ? validPositions[validPositions.length - 1]
      : null;

  // Susun koordinat untuk jalur Polyline.
  const routeCoordinates = validPositions.map((p) => [
    Number(p.latitude),
    Number(p.longitude),
  ]);

  return (
    <section className="bg-white border border-[#e5e7eb] rounded-xl p-4 sm:p-5 mb-6 overflow-hidden">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 sm:gap-4 mb-4">
        <div>
          <h3 className="m-0 mb-1.5 text-base sm:text-lg font-bold text-[#1e293b]">
            Peta Pemantauan
          </h3>
          <p className="m-0 text-xs sm:text-sm text-[#718096]">
            Menampilkan jalur perjalanan berdasarkan rekaman GPS pendaki.
          </p>
        </div>

        <span className="self-start sm:self-auto shrink-0 px-3 py-1.5 rounded-lg bg-[#edf7f3] text-[#23785d] text-xs sm:text-[13px] font-medium">
          {validPositions.length > 0
            ? `${validPositions.length} titik jalur`
            : "Belum ada GPS FIX"}
        </span>
      </div>

      <div className="relative z-0 h-[280px] sm:h-[360px] lg:h-[420px] w-full overflow-hidden rounded-[10px] border border-[#e2e8f0]">
        <MapContainer
          center={DEFAULT_CENTER}
          zoom={13}
          scrollWheelZoom
          className="h-full w-full z-[1]"
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />

          <MapUpdater position={latestPosition} />

          {/* Garis jalur perjalanan pendaki */}
          {routeCoordinates.length >= 2 && (
            <Polyline
              positions={routeCoordinates}
              pathOptions={{
                color: "#16a34a",
                weight: 5,
                opacity: 0.85,
                lineCap: "round",
                lineJoin: "round",
              }}
            />
          )}

          {/* Marker posisi GPS terbaru */}
          {latestPosition && (
            <Marker
              position={[
                Number(latestPosition.latitude),
                Number(latestPosition.longitude),
              ]}
              icon={gpsIcon}
            >
              <Popup>
                <strong>Posisi GPS Terbaru</strong>
                <br />
                Counter: #{latestPosition.counter}
                <br />
                Status: {latestPosition.status}
                <br />
                Latitude: {latestPosition.latitude}
                <br />
                Longitude: {latestPosition.longitude}
                <br />
                Ketinggian: {latestPosition.altitude} m
                <br />
                Satelit: {latestPosition.satellites}
                <br />
                RSSI: {latestPosition.rssi} dBm
                <br />
                SNR: {latestPosition.snr} dB
                <br />
                Diterima:{" "}
                {latestPosition.receivedAt
                  ? new Date(
                      latestPosition.receivedAt
                    ).toLocaleString("id-ID")
                  : "-"}
              </Popup>
            </Marker>
          )}
        </MapContainer>
      </div>

      {!latestPosition && (
        <p className="mt-3 mb-0 text-[#718096] text-[13px]">
          Belum ada posisi GPS valid berstatus FIX.
        </p>
      )}
    </section>
  );
}
