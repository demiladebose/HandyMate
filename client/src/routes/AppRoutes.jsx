import { Routes, Route } from "react-router-dom";
import Layout from "../components/common/Layout";
import Home from "../pages/public/Home";
import Services from "../pages/public/Services";
import ServiceDetails from "../pages/public/ServiceDetails";
import ProviderDetails from "../pages/public/ProviderDetails";
import Login from "../pages/auth/Login";
import Register from "../pages/auth/Register";
import Dashboard from "../pages/Dashboard";
import ProviderProfileForm from "../pages/provider/ProviderProfileForm";
import MyServices from "../pages/provider/MyServices";
import ServiceForm from "../pages/provider/ServiceForm";
import ProtectedRoute from "./ProtectedRoute";
import MyBookings from "../pages/MyBookings";
import BookingDetails from "../pages/BookingDetails";
import Notifications from "../pages/Notifications";
import AdminDashboard from "../pages/admin/AdminDashboard";
import ForgotPassword from "../pages/auth/ForgotPassword";
import ResetPassword from "../pages/auth/ResetPassword";
import ChangePassword from "../pages/ChangePassword";

const providerOnly = (el) => (
  <ProtectedRoute roles={["provider"]}>{el}</ProtectedRoute>
);

const AppRoutes = () => (
  <Routes>
    <Route element={<Layout />}>
      <Route path="/" element={<Home />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/services" element={<Services />} />
      <Route path="/services/:id" element={<ServiceDetails />} />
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
        path="/bookings"
        element={
          <ProtectedRoute roles={["seeker", "provider"]}>
            <MyBookings />
          </ProtectedRoute>
        }
      />
      <Route
        path="/bookings/:id"
        element={
          <ProtectedRoute roles={["seeker", "provider"]}>
            <BookingDetails />
          </ProtectedRoute>
        }
      />

      <Route
        path="/provider/profile"
        element={providerOnly(<ProviderProfileForm />)}
      />
      <Route path="/provider/services" element={providerOnly(<MyServices />)} />
      <Route
        path="/provider/services/new"
        element={providerOnly(<ServiceForm />)}
      />
      <Route
        path="/provider/services/:id/edit"
        element={providerOnly(<ServiceForm />)}
      />
      <Route
        path="/notifications"
        element={
          <ProtectedRoute>
            <Notifications />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin"
        element={
          <ProtectedRoute roles={["admin"]}>
            <AdminDashboard />
          </ProtectedRoute>
        }
      />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/reset-password/:token" element={<ResetPassword />} />
      <Route
        path="/account/password"
        element={
          <ProtectedRoute>
            <ChangePassword />
          </ProtectedRoute>
        }
      />

      <Route path="*" element={<p className="p-8">Page not found</p>} />
    </Route>
  </Routes>
);

export default AppRoutes;
