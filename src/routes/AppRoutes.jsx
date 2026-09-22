import { Navigate, Route, Routes } from 'react-router-dom';
import MainLayout from '../components/layout/MainLayout';
import LoginView from '../features/auth';
import RegisterView from '../features/auth/RegisterView';
import RememberView from '../features/auth/RememberView';
import DashboardView from '../features/dashboard';
import OrdenesView from '../features/ordenes';
import UsuariosView from '../features/usuarios';
import AgendamientoView from '../features/agendamiento';
import CotizacionesView from '../features/cotizaciones';
import { useAuth } from '../store/authContext.jsx';
import VerifyEmailView from '../features/auth/VerifyEmailView.jsx';
import NewPasswordView from '../features/auth/NewPasswordView.jsx';
import VehiculosView from '../features/vehiculos';
import InventarioView from '../features/inventario';

function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) return null; // o un spinner
  return user ? children : <Navigate to="/login" replace />;
}

function GuestRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) return null;
  return !user ? children : <Navigate to="/" replace />;
}

function RoleRoute({ children, roles }) {
  const { user, loading } = useAuth();
  if (loading) return null;
  if (!user) return <Navigate to="/login" replace />;
  if (!roles.includes(user.rol)) return <Navigate to="/" replace />;
  return children;
}

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={
        <GuestRoute>
          <LoginView />
        </GuestRoute>
      } />

      <Route path="/register" element={
        <GuestRoute>
          <RegisterView />
        </GuestRoute>
      } />

      <Route path="/remember" element={
        <GuestRoute>
          <RememberView />
        </GuestRoute>
      } />

      <Route path="/verificar-correo" element={<VerifyEmailView />} />

      <Route path="/nueva-password" element={<NewPasswordView />} />

      <Route path="/" element={
        <ProtectedRoute>
          <MainLayout />
        </ProtectedRoute>
      }>
        <Route index element={<DashboardView />} />
        <Route path="ordenes" element={<OrdenesView />} />
        <Route path="agendamientos" element={
          <RoleRoute roles={["admin", "mecanico", "cliente"]}>
            <AgendamientoView />
          </RoleRoute>
        } />
        <Route path="cotizaciones" element={
          <RoleRoute roles={["admin", "mecanico", "cliente"]}>
            <CotizacionesView />
          </RoleRoute>
        } />

        {/* Solo admin puede ver usuarios e inventario */}
        <Route path="usuarios" element={
          <RoleRoute roles={["admin", "mecanico"]}>
            <UsuariosView />
          </RoleRoute>
        } />
        <Route path="vehiculos" element={
          <RoleRoute roles={["admin", "mecanico", "cliente"]}>
            <VehiculosView />
          </RoleRoute>
        } />
        <Route path="inventario" element={
          <RoleRoute roles={["admin", "mecanico"]}>
            <InventarioView />
          </RoleRoute>
        } />
      </Route>
    </Routes>
  );
}