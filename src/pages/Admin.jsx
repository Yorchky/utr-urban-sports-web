import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { apiFetch } from "../services/api";
import { useAuth } from "../context/AuthContext";

function Admin() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const [items, setItems] = useState([]);
  const [loans, setLoans] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [errors, setErrors] = useState([]);

  const [form, setForm] = useState({
    codigo: "",
    nombre: "",
    deporte: "",
    estadoFisico: "BUENO",
    cantidadTotal: 1,
  });

  const loadData = async () => {
    setLoading(true);
    setErrors([]);

    const results = await Promise.allSettled([
      apiFetch("/api/sports/items"),
      apiFetch("/api/sports/loans"),
      apiFetch("/api/users"),
    ]);

    const nextErrors = [];

    if (results[0].status === "fulfilled") {
      const data = results[0].value;
      setItems(Array.isArray(data) ? data : data?.items || []);
    } else {
      nextErrors.push("Inventario: " + results[0].reason.message);
    }

    if (results[1].status === "fulfilled") {
      const data = results[1].value;
      setLoans(Array.isArray(data) ? data : data?.loans || []);
    } else {
      nextErrors.push("Préstamos: " + results[1].reason.message);
    }

    if (results[2].status === "fulfilled") {
      const data = results[2].value;
      setUsers(Array.isArray(data) ? data : data?.users || []);
    } else {
      nextErrors.push("Usuarios: " + results[2].reason.message);
    }

    setErrors(nextErrors);
    setLoading(false);
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleCreateItem = async (e) => {
    e.preventDefault();
    setMessage("");

    if (
      !form.codigo.trim() ||
      !form.nombre.trim() ||
      !form.deporte.trim() ||
      Number(form.cantidadTotal) < 1
    ) {
      setMessage("Completa todos los campos correctamente.");
      return;
    }

    try {
      await apiFetch("/api/sports/items", {
        method: "POST",
        body: JSON.stringify({
          codigo: form.codigo.trim(),
          nombre: form.nombre.trim(),
          deporte: form.deporte.trim(),
          estadoFisico: form.estadoFisico,
          cantidadTotal: Number(form.cantidadTotal),
        }),
      });

      setMessage("Material registrado correctamente.");
      setForm({
        codigo: "",
        nombre: "",
        deporte: "",
        estadoFisico: "BUENO",
        cantidadTotal: 1,
      });
      await loadData();
    } catch (error) {
      setMessage(error.message);
    }
  };

  const handleUpdateItem = async (item) => {
    const estadoFisico = window.prompt(
      "Estado físico: NUEVO, BUENO o DESGASTADO",
      item.estadoFisico || "BUENO"
    );

    if (!estadoFisico) return;

    const normalizedState = estadoFisico.trim().toUpperCase();

    if (!["NUEVO", "BUENO", "DESGASTADO"].includes(normalizedState)) {
      alert("Estado físico no válido.");
      return;
    }

    const cantidad = window.prompt(
      "Cantidad total:",
      String(item.cantidadTotal ?? 1)
    );

    if (cantidad === null) return;

    const cantidadTotal = Number(cantidad);

    if (!Number.isInteger(cantidadTotal) || cantidadTotal < 1) {
      alert("La cantidad debe ser un entero mayor que cero.");
      return;
    }

    try {
      await apiFetch(`/api/sports/items/${item.id}`, {
        method: "PATCH",
        body: JSON.stringify({
          estadoFisico: normalizedState,
          cantidadTotal,
        }),
      });

      setMessage("Material actualizado correctamente.");
      await loadData();
    } catch (error) {
      setMessage(error.message);
    }
  };

  const handleReturn = async (loan) => {
    const estadoDevolucion = window.prompt(
      "Estado de devolución: BUENO o DANADO",
      "BUENO"
    );

    if (!estadoDevolucion) return;

    const normalizedState = estadoDevolucion.trim().toUpperCase();

    if (!["BUENO", "DANADO"].includes(normalizedState)) {
      alert("El estado debe ser BUENO o DANADO.");
      return;
    }

    const notas = window.prompt("Notas de devolución:", "") ?? "";

    try {
      await apiFetch(`/api/sports/loans/${loan.loanId}/return`, {
        method: "PATCH",
        body: JSON.stringify({
          estadoDevolucion: normalizedState,
          notas,
        }),
      });

      setMessage("Devolución registrada correctamente.");
      await loadData();
    } catch (error) {
      setMessage(error.message);
    }
  };

  const handleRoleChange = async (targetUser, rol) => {
    try {
      await apiFetch(`/api/users/${targetUser.id}/role`, {
        method: "PATCH",
        body: JSON.stringify({ rol }),
      });

      setMessage(`Rol de ${targetUser.nombre} actualizado.`);
      await loadData();
    } catch (error) {
      setMessage(error.message);
    }
  };

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const activeLoans = loans.filter(
    (loan) => String(loan.estatus || "").toUpperCase() === "ACTIVO"
  );

  return (
    <div className="dashboard">
      <header className="topbar">
        <h2>UTR SPORTS</h2>

        <nav>
          <Link to="/inventario">Inventory</Link>
          <Link to="/mis-prestamos">My Loans</Link>
          <Link className="active" to="/admin">Administration</Link>
        </nav>

        <div className="user-menu">
          <span>{user?.nombre || "Administrador"}</span>
          <button onClick={handleLogout}>Logout</button>
        </div>
      </header>

      <main className="inventory-content">
        <div className="page-heading">
          <div>
            <h1>Panel de administración</h1>
            <p>Gestión de material, préstamos y usuarios.</p>
          </div>
          <button className="primary-button" onClick={loadData}>
            Actualizar datos
          </button>
        </div>

        {message && <p>{message}</p>}

        {errors.map((error, index) => (
          <p className="unavailable" key={index}>{error}</p>
        ))}

        {loading ? (
          <p>Cargando información...</p>
        ) : (
          <>
            <section className="loans-summary">
              <div className="summary-card">
                <span>Materiales</span>
                <h2>{items.length}</h2>
              </div>
              <div className="summary-card">
                <span>Préstamos activos</span>
                <h2>{activeLoans.length}</h2>
              </div>
              <div className="summary-card">
                <span>Usuarios</span>
                <h2>{users.length}</h2>
              </div>
            </section>

            <section className="loans-table-container">
              <h2>Registrar material deportivo</h2>

              <form onSubmit={handleCreateItem} className="admin-form">
                <label>Código</label>
                <input
                  value={form.codigo}
                  onChange={(e) => setForm({ ...form, codigo: e.target.value })}
                  required
                />

                <label>Nombre</label>
                <input
                  value={form.nombre}
                  onChange={(e) => setForm({ ...form, nombre: e.target.value })}
                  required
                />

                <label>Deporte</label>
                <input
                  value={form.deporte}
                  onChange={(e) => setForm({ ...form, deporte: e.target.value })}
                  required
                />

                <label>Estado físico</label>
                <select
                  value={form.estadoFisico}
                  onChange={(e) => setForm({ ...form, estadoFisico: e.target.value })}
                >
                  <option value="NUEVO">NUEVO</option>
                  <option value="BUENO">BUENO</option>
                  <option value="DESGASTADO">DESGASTADO</option>
                </select>

                <label>Cantidad total</label>
                <input
                  type="number"
                  min="1"
                  value={form.cantidadTotal}
                  onChange={(e) => setForm({ ...form, cantidadTotal: e.target.value })}
                  required
                />

                <button className="primary-button" type="submit">
                  Registrar material
                </button>
              </form>
            </section>

            <section className="loans-table-container">
              <h2>Inventario deportivo</h2>
              <table className="inventory-table">
                <thead>
                  <tr>
                    <th>Código</th>
                    <th>Material</th>
                    <th>Deporte</th>
                    <th>Estado</th>
                    <th>Total</th>
                    <th>Disponibles</th>
                    <th>Acción</th>
                  </tr>
                </thead>
                <tbody>
                  {items.map((item) => (
                    <tr key={item.id}>
                      <td>{item.codigo}</td>
                      <td>{item.nombre}</td>
                      <td>{item.deporte}</td>
                      <td>{item.estadoFisico}</td>
                      <td>{item.cantidadTotal}</td>
                      <td>{item.disponibles ?? item.cantidadDisponible ?? "—"}</td>
                      <td>
                        <button
                          className="select-button"
                          onClick={() => handleUpdateItem(item)}
                        >
                          Editar
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </section>

            <section className="loans-table-container">
              <h2>Préstamos y devoluciones</h2>
              <table className="loans-table">
                <thead>
                  <tr>
                    <th>Material</th>
                    <th>Usuario</th>
                    <th>Cantidad</th>
                    <th>Salida</th>
                    <th>Estado</th>
                    <th>Acción</th>
                  </tr>
                </thead>
                <tbody>
                  {loans.map((loan) => (
                    <tr key={loan.loanId}>
                      <td>{loan.item || "—"}</td>
                      <td>{loan.usuario || "—"}</td>
                      <td>{loan.cantidad}</td>
                      <td>{loan.horaSalida ? new Date(loan.horaSalida).toLocaleString("es-MX") : "—"}</td>
                      <td>{loan.estatus}</td>
                      <td>
                        {String(loan.estatus).toUpperCase() === "ACTIVO" ? (
                          <button
                            className="select-button"
                            onClick={() => handleReturn(loan)}
                          >
                            Recibir devolución
                          </button>
                        ) : (
                          "—"
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </section>

            <section className="loans-table-container">
              <h2>Administrar usuarios</h2>
              <table className="loans-table">
                <thead>
                  <tr>
                    <th>Nombre</th>
                    <th>Matrícula</th>
                    <th>Correo</th>
                    <th>Rol</th>
                    <th>Estado</th>
                    <th>Actualizar rol</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((targetUser) => (
                    <tr key={targetUser.id}>
                      <td>{targetUser.nombre}</td>
                      <td>{targetUser.matricula}</td>
                      <td>{targetUser.email}</td>
                      <td>{targetUser.rol}</td>
                      <td>{targetUser.activo ? "Activo" : "Inactivo"}</td>
                      <td>
                        <select
                          value={targetUser.rol}
                          onChange={(e) => handleRoleChange(targetUser, e.target.value)}
                        >
                          <option value="USER">USER</option>
                          <option value="ADMIN">ADMIN</option>
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </section>
          </>
        )}
      </main>
    </div>
  );
}

export default Admin;


