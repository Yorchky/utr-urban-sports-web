
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { apiFetch } from "../services/api";

function Inventory() {
  const navigate = useNavigate();

  const [search, setSearch] = useState("");
  const [sport, setSport] = useState("All Sports");
  const [equipment, setEquipment] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadEquipment = async () => {
      try {
        setLoading(true);
        setError("");

        const data = await apiFetch("/api/sports/items");
        setEquipment(Array.isArray(data) ? data : data.items || []);
      } catch (err) {
        setError(err.message || "No se pudo cargar el inventario");
      } finally {
        setLoading(false);
      }
    };

    loadEquipment();
  }, []);

  const filteredEquipment = equipment.filter((item) => {
    const name = (item.nombre || item.name || "").toLowerCase();
    const sportName = item.deporte || item.deporteNombre || item.sport || "";

    const matchesSearch = name.includes(search.toLowerCase());
    const matchesSport =
      sport === "All Sports" || sportName === sport;

    return matchesSearch && matchesSport;
  });

  const handleSelect = (item) => {
    const available = item.cantidadDisponible ?? item.disponibles ?? item.available ?? 0;

    if (available <= 0) return;

    navigate("/solicitar-prestamo", {
      state: {
        equipment: item.nombre || item.name,
        itemId: item.id,
        available,
      },
    });
  };

  return (
    <div className="dashboard">
      <header className="topbar">
        <h2>UTR SPORTS</h2>
        <span className="brand-separator">/</span>

        <nav>
          <Link className="active" to="/inventario">
            Inventory
          </Link>
          <Link to="/mis-prestamos">My Loans</Link>
        </nav>

        <div className="user-menu">
          <span>Student</span>
          <Link to="/login">Logout</Link>
        </div>
      </header>

      <main className="inventory-content">
        <div className="page-heading">
          <h1>Inventory</h1>
          <button
            className="primary-button"
            onClick={() => navigate("/solicitar-prestamo")}
          >
            Request Loan
          </button>
        </div>

        <div className="inventory-filters">
          <input
            type="text"
            placeholder="Search equipment"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          <select value={sport} onChange={(e) => setSport(e.target.value)}>
            <option>All Sports</option>
            <option>Basketball</option>
            <option>Football</option>
            <option>Volleyball</option>
            <option>Badminton</option>
            <option>Training</option>
            <option>Table tennis</option>
          </select>
        </div>

        {loading && <p>Loading inventory...</p>}

        {error && <p className="unavailable">{error}</p>}

        {!loading && !error && (
          <>
            <div className="inventory-table-container">
              <table className="inventory-table">
                <thead>
                  <tr>
                    <th>Equipment</th>
                    <th>Sport</th>
                    <th>Available</th>
                    <th>Action</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredEquipment.map((item) => {
                    const available =
                      item.cantidadDisponible ??
                      item.disponibles ??
                      item.available ??
                      0;

                    return (
                      <tr key={item.id}>
                        <td>{item.nombre || item.name}</td>
                        <td>{item.deporte || item.deporteNombre || item.sport}</td>
                        <td>{available}</td>
                        <td>
                          {available > 0 ? (
                            <button
                              className="select-button"
                              onClick={() => handleSelect(item)}
                            >
                              Select
                            </button>
                          ) : (
                            <span className="unavailable">Unavailable</span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <p className="item-count">
              {filteredEquipment.length} items
            </p>
          </>
        )}
      </main>

      <footer className="dashboard-footer">
        <span>Universidad Tecnológica El Retoño</span>
        <span>Préstamo de equipo deportivo</span>
      </footer>
    </div>
  );
}

export default Inventory;
