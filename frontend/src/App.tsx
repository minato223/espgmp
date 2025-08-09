import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Login from "./pages/Login";
import Employee from "./pages/Employee";
import History from "./pages/History";
import ProtectedLayout from "./ProtectedLayout";
import './App.css'
import EmployeeEdit from "./pages/EmployeeEdit";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />

        {/* Routes protégées avec menu */}
        <Route path="/" element={<ProtectedLayout />}>
          <Route index element={<Navigate to="/employees" />} />
          <Route path="employees" element={<Employee />} />
          <Route path="employees/new" element={<EmployeeEdit />} />
          <Route path="employees/edit/:id" element={<EmployeeEdit />} />
          <Route path="history" element={<History />} />
        </Route>

        {/* Catch-all */}
        <Route path="*" element={<Navigate to="/login" />} />
      </Routes>
    </BrowserRouter>
  );
}
