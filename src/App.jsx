
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import Login from "./pages/Login";
import Register from "./pages/Register";
import Inventory from "./pages/Inventory";
import RequestLoan from "./pages/RequestLoan";
import MyLoans from "./pages/MyLoans";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigate to="/login" replace />} />
        <Route path="/login" element={<Login />} />
        <Route path="/registro" element={<Register />} />
        <Route path="/inventario" element={<Inventory />} />
        <Route path="/solicitar-prestamo" element={<RequestLoan />} />
        <Route path="/mis-prestamos" element={<MyLoans />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
