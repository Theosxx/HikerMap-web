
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
    <section className="content-card map-card">
      <div className="map-heading">
        <div>
          <h3>Peta Pemantauan</h3>
          <p>
            Menampilkan jalur perjalanan berdasarkan rekaman GPS pendaki.
          </p>
        </div>

        <span className="map-count">
          {validPositions.length > 0
            ? `${validPositions.length} titik jalur`
            : "Belum ada GPS FIX"}
        </span>
      </div>

      <div className="hiker-map">
        <MapContainer
          center={DEFAULT_CENTER}
          zoom={13}
          scrollWheelZoom
          className="leaflet-map"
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
        <p className="map-empty">
          Belum ada posisi GPS valid berstatus FIX.
        </p>
      )}
    </section>
  );
}
