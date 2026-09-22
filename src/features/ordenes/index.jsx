import { useEffect, useMemo, useState } from "react";
import { useAuth } from "../../store/authContext";
import OrdenList from "./components/OrdenList";
import OrdenFilters from "./components/OrdenFilters";

import LoadingModal from "../../components/ui/LoadingModal/LoadingModal";
import Modal from "../../components/ui/Modal/modal";
import ConfirmModal from "../../components/ui/ConfirmModal/ConfirmModal";

import {
    getAllOrdenes,
    getOrdenesByUser,
    deleteOrden,
    changeEstado,
} from "./services";

import styles from "./OrdenesView.module.css";

export default function OrdenesView() {
    const { user } = useAuth();

    const [ordenes, setOrdenes] = useState([]);

    const [filters, setFilters] = useState({
        search: "",
        estado: "all",
        page: 0,
        size: 20,
    });

    const [isLoading, setIsLoading] = useState(false);
    const [showModal, setShowModal] = useState(false);
    const [message, setMessage] = useState("");
    const [title, setTitle] = useState("");
    const [type, setType] = useState("info");

    const [confirmOpen, setConfirmOpen] = useState(false);
    const [ordenToDelete, setOrdenToDelete] = useState(null);

    const fetchOrdenes = async () => {
        setIsLoading(true);

        try {
            if (user?.rol === "cliente") {
                const data = await getOrdenesByUser();

                setOrdenes(
                    Array.isArray(data)
                        ? data
                        : data?.contenido || []
                );
            } else {
                /*
                 * Cargamos las órdenes sin enviar el buscador al backend.
                 * El filtro se hace sobre los campos que realmente muestra
                 * OrdenList.
                 */
                const params = {
                    page: 0,
                    size: 1000,
                };

                const data = await getAllOrdenes(params);

                setOrdenes(data?.contenido || []);
            }
        } catch (error) {
            console.error(error);

            setTitle("Error");
            setType("error");
            setMessage("No se pudieron cargar las órdenes");
            setShowModal(true);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        if (user) {
            fetchOrdenes();
        }
    }, [user]);

    /*
     * FILTRO SOBRE LOS CAMPOS DE LA TABLA
     */
    const filteredOrdenes = useMemo(() => {
        const search = filters.search
            ?.trim()
            .toLowerCase();

        return ordenes.filter((orden) => {
            /*
             * Cliente
             */
            const cliente = [
                orden.usuarioNombres,
                orden.usuarioApellidos,
                orden.usuarioDocumento,
            ]
                .filter(Boolean)
                .join(" ")
                .toLowerCase();

            /*
             * Vehículo
             */
            const vehiculo = [
                orden.vehiculoPlaca,
                orden.vehiculoMarca,
                orden.vehiculoModelo,
            ]
                .filter(Boolean)
                .join(" ")
                .toLowerCase();

            /*
             * Mecánicos
             */
            const mecanicos = Array.isArray(orden.mecanicosNombres)
                ? orden.mecanicosNombres.join(" ").toLowerCase()
                : String(orden.mecanicosNombres || "").toLowerCase();

            /*
             * Estado
             */
            const estado = String(orden.estado || "").toLowerCase();

            /*
             * Total
             */
            const total = String(orden.total ?? "").toLowerCase();

            /*
             * Fecha
             *
             * Se permiten búsquedas como:
             * 21/09/2026
             * 21-09-2026
             * 2026
             */
            const fecha = orden.fechaEntrada
                ? new Date(orden.fechaEntrada)
                    .toLocaleDateString("es-CO")
                    .toLowerCase()
                : "";

            /*
             * El buscador busca en TODOS los campos visibles
             * de la tabla.
             */
            const searchMatch =
                !search ||
                cliente.includes(search) ||
                vehiculo.includes(search) ||
                mecanicos.includes(search) ||
                estado.includes(search) ||
                total.includes(search) ||
                fecha.includes(search);

            /*
             * Filtro independiente por estado.
             */
            const estadoMatch =
                filters.estado === "all" ||
                orden.estado === filters.estado;

            return searchMatch && estadoMatch;
        });
    }, [ordenes, filters.search, filters.estado]);

    const handleConfirmDelete = async () => {
        if (!ordenToDelete) return;

        setIsLoading(true);

        try {
            await deleteOrden(ordenToDelete.id);

            setTitle("Éxito");
            setType("success");
            setMessage("Orden desactivada correctamente");

            await fetchOrdenes();
        } catch (error) {
            console.error(error);

            setTitle("Error");
            setType("error");
            setMessage("No se pudo eliminar la orden");
        } finally {
            setConfirmOpen(false);
            setOrdenToDelete(null);
            setIsLoading(false);
            setShowModal(true);
        }
    };

    return (
        <>
            {isLoading && (
                <LoadingModal mensaje="Procesando..." />
            )}

            {showModal && (
                <Modal
                    title={title}
                    message={message}
                    onClose={() => setShowModal(false)}
                    type={type}
                />
            )}

            <ConfirmModal
                isOpen={confirmOpen}
                title="Eliminar orden"
                message="¿Seguro que deseas desactivar esta orden?"
                onConfirm={handleConfirmDelete}
                onCancel={() => {
                    setConfirmOpen(false);
                    setOrdenToDelete(null);
                }}
            />

            <div className={styles.container}>
                <div className={styles.header}>
                    <h1 className={styles.title}>
                        Órdenes
                    </h1>

                    <p className={styles.subtitle}>
                        Administra las órdenes del taller
                    </p>
                </div>

                <OrdenFilters
                    filters={filters}
                    onFilterChange={setFilters}
                />

                <OrdenList
                    ordenes={filteredOrdenes}
                    canEdit={user?.rol !== "cliente"}
                    onDelete={(orden) => {
                        setOrdenToDelete(orden);
                        setConfirmOpen(true);
                    }}
                    onChangeEstado={
                        user?.rol !== "cliente"
                            ? changeEstado
                            : undefined
                    }
                    onRefresh={fetchOrdenes}
                />
            </div>
        </>
    );
}
