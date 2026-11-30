import { Routes, Route } from "react-router-dom";
import Layout from "../components/common/Layout";
import Home from "../pages/public/Home";
import ProviderDetails from "../pages/public/ProviderDetails";
import Login from "../pages/auth/Login";
import Register from "../pages/auth/Register";
import Dashboard from "../pages/Dashboard";
import ProviderProfileForm from "../pages/provider/ProviderProfileForm";
import ProtectedRoute from "./ProtectedRoute";

const AppRoutes = () => (
  <Routes>
    <Route element={<Layout />}>
      <Route path="/" element={<Home />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/providers/:id" element={<ProviderDetails />} />
      <Route
        path="/dashboard"
        element={
          <ProtectedRoute>
            <Dashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/provider/profile"
        element={
          <ProtectedRoute roles={["provider"]}>
            <ProviderProfileForm />
          </ProtectedRoute>
        }
      />
      <Route path="*" element={<p className="p-8">Page not found</p>} />
    </Route>
  </Routes>
);

export default AppRoutes;
