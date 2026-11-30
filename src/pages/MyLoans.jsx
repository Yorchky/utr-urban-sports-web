
import { Link, useNavigate } from "react-router-dom";

function MyLoans() {
  const navigate = useNavigate();

  // Datos de ejemplo. Después se obtendrán desde la API.
  const loans = [
    {
      id: 1,
      equipment: "Basketball",
      quantity: 1,
      pickupDate: "2026-11-24",
      returnDate: "2026-11-26",
      purpose: "Basketball practice",
      status: "ACTIVE",
    },
    {
      id: 2,
      equipment: "Football",
      quantity: 2,
      pickupDate: "2026-11-20",
      returnDate: "2026-11-21",
      purpose: "Football training",
      status: "FINISHED",
    },
    {
      id: 3,
      equipment: "Volleyball",
      quantity: 1,
      pickupDate: "2026-11-18",
      returnDate: "2026-11-19",
      purpose: "Volleyball match",
      status: "FINISHED",
    },
  ];

  const handleLogout = () => {
    navigate("/login");
  };

  return (
    <div className="dashboard">
      <header className="topbar">
        <h2>UTR SPORTS</h2>

        <nav>
          <Link to="/inventario">Inventory</Link>
          <Link to="/mis-prestamos">My Loans</Link>
        </nav>

        <div className="user-menu">
          <span>Student</span>
          <button onClick={handleLogout}>Logout</button>
        </div>
      </header>

      <main className="loans-content">
        <div className="page-heading">
          <div>
            <h1>My Loans</h1>
            <p>Check your active loans and loan history.</p>
          </div>

          <Link to="/inventario" className="new-loan-button">
            New Loan
          </Link>
        </div>

        <section className="loans-summary">
          <div className="summary-card">
            <span>Total Loans</span>
            <h2>{loans.length}</h2>
          </div>

          <div className="summary-card">
            <span>Active Loans</span>
            <h2>
              {loans.filter((loan) => loan.status === "ACTIVE").length}
            </h2>
          </div>

          <div className="summary-card">
            <span>Finished Loans</span>
            <h2>
              {loans.filter((loan) => loan.status === "FINISHED").length}
            </h2>
          </div>
        </section>

        <section className="loans-table-container">
          <h2>Loan History</h2>

          <table className="loans-table">
            <thead>
              <tr>
                <th>Equipment</th>
                <th>Quantity</th>
                <th>Pickup Date</th>
                <th>Return Date</th>
                <th>Purpose</th>
                <th>Status</th>
              </tr>
            </thead>

            <tbody>
              {loans.map((loan) => (
                <tr key={loan.id}>
                  <td>{loan.equipment}</td>
                  <td>{loan.quantity}</td>
                  <td>{loan.pickupDate}</td>
                  <td>{loan.returnDate}</td>
                  <td>{loan.purpose}</td>
                  <td>
                    <span
                      className={
                        loan.status === "ACTIVE"
                          ? "loan-status active"
                          : "loan-status finished"
                      }
                    >
                      {loan.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      </main>

      <footer className="dashboard-footer">
        UTR SPORTS © 2026
      </footer>
    </div>
  );
}

export default MyLoans;
