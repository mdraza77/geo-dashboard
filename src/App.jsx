import React, { useState } from "react";
import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import L from "leaflet";

// --- 1. MOCK DATA GENERATOR ---
// Generates 5000 fake project objects with random coordinates
const allData = Array.from({ length: 5000 }).map((_, i) => ({
  id: i + 1,
  name: `Project ${i + 1}`,
  lat: 20 + Math.random() * 10,
  lng: 78 + Math.random() * 10,
  status: i % 2 === 0 ? "Active" : "Pending",
}));

// --- 2. LEAFLET ICON FIX ---
// Standard fix for missing marker icons in React-Leaflet
L.Marker.prototype.options.icon = L.icon({
  iconUrl: "https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon.png",
  shadowUrl: "https://unpkg.com/leaflet@1.7.1/dist/images/marker-shadow.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
});

// --- 3. MAP CONTROLLER COMPONENT ---
// This component handles the map animation (FlyTo) when a location is selected
const ChangeView = ({ center }) => {
  const map = useMap(); // Hook to access the Leaflet map instance
  if (center) map.flyTo(center, 8); // Animate the map to the new center with zoom level 8
  return null; // This component renders nothing visually
};

const App = () => {
  // --- STATE MANAGEMENT ---
  const [search, setSearch] = useState(""); // Stores search input
  const [selected, setSelected] = useState(null); // Stores the currently selected project object
  const [page, setPage] = useState(0); // Stores the current page number

  // --- DATA LOGIC ---
  // 1. Filter: Keep only items matching the search text
  const filteredData = allData.filter((p) =>
    p.name.toLowerCase().includes(search.toLowerCase()),
  );

  // 2. Pagination: Slice the filtered list to show only 10 items per page
  const displayData = filteredData.slice(page * 10, (page + 1) * 10);

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100vh" }}>
      {/* HEADER */}
      <header style={{ background: "#222", color: "#fff", padding: "10px" }}>
        <h2>Geo Dashboard</h2>
      </header>

      <div style={{ display: "flex", flex: 1 }}>
        {/* LEFT PANEL: TABLE & SEARCH */}
        <div style={{ width: "40%", padding: "15px", overflowY: "auto" }}>
          {/* Search Input */}
          <input
            placeholder="Search projects..."
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(0); // Reset to page 0 when searching
            }}
            style={{ width: "100%", padding: "8px", marginBottom: "10px" }}
          />

          {/* Data Table */}
          <table
            border="1"
            style={{ width: "100%", borderCollapse: "collapse" }}
          >
            <tbody>
              {displayData.map((p) => (
                <tr
                  key={p.id}
                  onClick={() => setSelected(p)} // Update state on click
                  style={{
                    cursor: "pointer",
                    // Highlight row if it matches the selected ID
                    background: selected?.id === p.id ? "#e0e0e0" : "#fff",
                  }}
                >
                  <td style={{ padding: "8px" }}>{p.name}</td>
                  <td style={{ padding: "8px" }}>{p.status}</td>
                </tr>
              ))}
            </tbody>
          </table>

          {/* Pagination Controls */}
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

        {/* RIGHT PANEL: MAP */}
        <div style={{ width: "60%" }}>
          <MapContainer center={[20, 78]} zoom={5} style={{ height: "100%" }}>
            <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />

            {/* Controller to move the map when 'selected' changes */}
            <ChangeView
              center={selected ? [selected.lat, selected.lng] : null}
            />

            {/* Render Markers for visible data */}
            {displayData.map((p) => (
              <Marker
                key={p.id}
                position={[p.lat, p.lng]}
                eventHandlers={{ click: () => setSelected(p) }} // Select on marker click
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
