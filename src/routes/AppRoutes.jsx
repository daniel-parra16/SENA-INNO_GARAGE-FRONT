import { Navigate, Route, Routes } from "react-router-dom";
import MainLayout from "../components/layout/MainLayout";
import LoginView from "../features/auth";
import RegisterView from "../features/auth/RegisterView";
import RememberView from "../features/auth/RememberView";
import DashboardView from "../features/dashboard";
import OrdenesView from "../features/ordenes";
import UsuariosView from "../features/usuarios";
import AgendamientoView from "../features/agendamiento";
import CotizacionesView from "../features/cotizaciones";
import { useAuth } from "../store/authContext.jsx";
import VerifyEmailView from "../features/auth/VerifyEmailView.jsx";
import NewPasswordView from "../features/auth/NewPasswordView.jsx";
import VehiculosView from "../features/vehiculos";
import InventarioView from "../features/inventario";

// Permite que solo accedan los usuarios no logueados.
function GuestRoute({ children }) {
    const { user } = useAuth();

    return !user ? children : <Navigate to="/" replace />;
}

// Proteje las rutas en caso que el usuario no se encuentre logueado.
function ProtectedRoute({ children }) {
    const { user } = useAuth();
    return user ? children : <Navigate to="/login" replace />;
}

// Proteje las rutas que requieren un rol específico
function RoleRoute({ children, roles }) {
    const { user } = useAuth();
    if (!user) return <Navigate to="/login" replace />;
    if (!roles.includes(user.rol)) return <Navigate to="/" replace />;
    return children;
}

export default function AppRoutes() {
    return (
        <Routes>
            <Route
                path="/login"
                element={
                    <GuestRoute>
                        <LoginView />
                    </GuestRoute>
                }
            />

            <Route
                path="/register"
                element={
                    <GuestRoute>
                        <RegisterView />
                    </GuestRoute>
                }
            />

            <Route
                path="/remember"
                element={
                    <GuestRoute>
                        <RememberView />
                    </GuestRoute>
                }
            />

            <Route path="/verificar-correo" element={<VerifyEmailView />} />

            <Route path="/nueva-password" element={<NewPasswordView />} />

            <Route
                path="/"
                element={
                    <ProtectedRoute>
                        <MainLayout />
                    </ProtectedRoute>
                }
            >
                <Route index element={<DashboardView />} />
                <Route path="ordenes" element={<OrdenesView />} />
                <Route
                    path="agendamientos"
                    element={
                        <RoleRoute roles={["admin", "mecanico", "cliente"]}>
                            <AgendamientoView />
                        </RoleRoute>
                    }
                />
                <Route
                    path="cotizaciones"
                    element={
                        <RoleRoute roles={["admin", "mecanico", "cliente"]}>
                            <CotizacionesView />
                        </RoleRoute>
                    }
                />

                {/* Solo admin puede ver usuarios e inventario */}
                <Route
                    path="usuarios"
                    element={
                        <RoleRoute roles={["admin", "mecanico"]}>
                            <UsuariosView />
                        </RoleRoute>
                    }
                />
                <Route
                    path="vehiculos"
                    element={
                        <RoleRoute roles={["admin", "mecanico", "cliente"]}>
                            <VehiculosView />
                        </RoleRoute>
                    }
                />
                <Route
                    path="inventario"
                    element={
                        <RoleRoute roles={["admin", "mecanico"]}>
                            <InventarioView />
                        </RoleRoute>
                    }
                />
            </Route>
        </Routes>
    );
}
