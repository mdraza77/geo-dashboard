import React, { useState, useMemo } from "react";
import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import L from "leaflet";

// --- 1. DATA & ICONS ---
const allData = Array.from({ length: 5000 }).map((_, i) => ({
  id: i + 1,
  name: `Project ${i + 1}`,
  lat: 20 + Math.random() * 10,
  lng: 78 + Math.random() * 10,
  status: i % 2 === 0 ? "Active" : "Pending",
}));

// Leaflet fix (Pins dikhane ke liye)
L.Marker.prototype.options.icon = L.icon({
  iconUrl: "https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon.png",
  shadowUrl: "https://unpkg.com/leaflet@1.7.1/dist/images/marker-shadow.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
});

// --- 2. MAP CONTROLLER (Map ko Zoom/Move karne ke liye) ---
const ChangeView = ({ center }) => {
  const map = useMap();
  if (center) map.flyTo(center, 8); // Chutki mein map wahan pahunch jayega
  return null;
};

const App = () => {
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState(null);
  const [page, setPage] = useState(0);

  // Filter logic: Jo search box mein likha hai sirf wahi dikhao
  const filteredData = allData.filter((p) =>
    p.name.toLowerCase().includes(search.toLowerCase()),
  );
  const displayData = filteredData.slice(page * 10, (page + 1) * 10);

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100vh" }}>
      <header style={{ background: "#222", color: "#fff", padding: "10px" }}>
        Geo Dashboard
      </header>

      <div style={{ display: "flex", flex: 1 }}>
        {/* TABLE SECTION */}
        <div style={{ width: "40%", padding: "15px", overflowY: "auto" }}>
          <input
            placeholder="Search projects..."
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(0);
            }}
            style={{ width: "100%", padding: "8px", marginBottom: "10px" }}
          />
          <table
            border="1"
            style={{ width: "100%", borderCollapse: "collapse" }}
          >
            {displayData.map((p) => (
              <tr
                key={p.id}
                onClick={() => setSelected(p)}
                style={{
                  cursor: "pointer",
                  background: selected?.id === p.id ? "#ddd" : "#fff",
                }}
              >
                <td style={{ padding: "8px" }}>{p.name}</td>
                <td style={{ padding: "8px" }}>{p.status}</td>
              </tr>
            ))}
          </table>
          <div style={{ marginTop: "10px" }}>
            <button onClick={() => setPage((p) => Math.max(0, p - 1))}>
              Prev
            </button>
            <button
              onClick={() => setPage((p) => p + 1)}
              style={{ marginLeft: "5px" }}
            >
              Next
            </button>
          </div>
        </div>

        {/* MAP SECTION */}
        <div style={{ width: "60%" }}>
          <MapContainer center={[20, 78]} zoom={5} style={{ height: "100%" }}>
            <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
            <ChangeView
              center={selected ? [selected.lat, selected.lng] : null}
            />
            {displayData.map((p) => (
              <Marker
                key={p.id}
                position={[p.lat, p.lng]}
                eventHandlers={{ click: () => setSelected(p) }}
              >
                <Popup>{p.name}</Popup>
              </Marker>
            ))}
          </MapContainer>
        </div>
      </div>
    </div>
  );
};

export default App;
