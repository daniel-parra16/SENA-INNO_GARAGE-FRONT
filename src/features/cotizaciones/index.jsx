import { useEffect, useMemo, useState } from "react";
import { useAuth } from "../../store/authContext";
import CotizacionList from "./components/CotizacionList";
import CotizacionFilters from "./components/CotizacionFilters";
import LoadingModal from "../../components/ui/LoadingModal/LoadingModal";
import Modal from "../../components/ui/Modal/modal";
import ConfirmModal from "../../components/ui/ConfirmModal/ConfirmModal";
import FormModal from "../../components/ui/Modal/FormModal";
import CotizacionForm from "./components/CotizacionForm";

import {
    getAllCotizaciones,
    getCotizacionesByUser,
    createCotizacion,
    updateCotizacion,
    deleteCotizacion,
    cambiarEstadoCotizacion,
} from "./services";

import styles from "./CotizacionesView.module.css";
import { createOrden } from "../ordenes/services";
import OrdenForm from "../ordenes/components/OrdenForm";

export default function CotizacionesView() {
    const { user } = useAuth();

    const [cotizaciones, setCotizaciones] = useState([]);

    const [filters, setFilters] = useState({
        search: "",
        estado: "all",
        page: 0,
        size: 20,
    });

    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isLoading, setIsLoading] = useState(false);

    const [showModal, setShowModal] = useState(false);
    const [selected, setSelected] = useState(null);

    const [message, setMessage] = useState("");
    const [title, setTitle] = useState("");
    const [type, setType] = useState("info");

    const [confirmOpen, setConfirmOpen] = useState(false);
    const [selectedCotizacion, setSelectedCotizacion] = useState(null);

    const [cancelOpen, setCancelOpen] = useState(false);
    const [cotizacionParaCancelar, setCotizacionParaCancelar] =
        useState(null);

    const [ordenModalOpen, setOrdenModalOpen] = useState(false);
    const [cotizacionParaOrden, setCotizacionParaOrden] = useState(null);

    /*
     * ============================================================
     * CARGAR COTIZACIONES
     * ============================================================
     */
    const fetchCotizaciones = async () => {
        setIsLoading(true);

        try {
            if (user?.rol === "cliente") {
                const data = await getCotizacionesByUser();

                setCotizaciones(
                    Array.isArray(data)
                        ? data
                        : data?.contenido || [],
                );
            } else {
                /*
                 * No mandamos search/estado al backend.
                 * El filtrado se hace abajo sobre los campos de la tabla.
                 */
                const params = {
                    page: 0,
                    size: 1000,
                };

                const data = await getAllCotizaciones(params);

                setCotizaciones(data?.contenido || []);
            }
        } catch (error) {
            console.error(error);

            setType("error");
            setTitle("Error");
            setMessage("No se pudieron cargar las cotizaciones");
            setShowModal(true);
        } finally {
            setIsLoading(false);
        }
    };

    /*
     * Cargar solamente cuando cambia el usuario.
     *
     * Ya no hacemos una petición cada vez que cambia el buscador.
     */
    useEffect(() => {
        if (user) {
            fetchCotizaciones();
        }
    }, [user]);

    /*
     * ============================================================
     * FILTRO
     * ============================================================
     *
     * Busca sobre los mismos campos que aparecen en CotizacionList:
     *
     * Cliente:
     * - usuarioId
     * - usuarioNombres
     * - usuarioApellidos
     *
     * Vehículo:
     * - placaVehiculo
     *
     * Estado:
     * - estado
     *
     * Total:
     * - total
     *
     * Fecha:
     * - fechaEntrada
     */
    const filteredCotizaciones = useMemo(() => {
        const search = filters.search?.trim().toLowerCase();

        return cotizaciones.filter((cotizacion) => {
            /*
             * Cliente
             */
            const cliente = [
                cotizacion.usuarioId,
                cotizacion.usuarioNombres,
                cotizacion.usuarioApellidos,
            ]
                .filter(
                    (value) =>
                        value !== null &&
                        value !== undefined,
                )
                .join(" ")
                .toLowerCase();

            /*
             * Vehículo
             */
            const vehiculo = String(
                cotizacion.placaVehiculo || "",
            ).toLowerCase();

            /*
             * Estado
             */
            const estado = String(
                cotizacion.estado || "",
            ).toLowerCase();

            /*
             * Total
             */
            const total = String(
                cotizacion.total ?? "",
            ).toLowerCase();

            /*
             * Fecha
             *
             * Permite buscar, por ejemplo:
             * 20/09/2026
             * 20/09
             * 2026
             */
            let fecha = "";

            if (cotizacion.fechaEntrada) {
                const date = new Date(
                    cotizacion.fechaEntrada,
                );

                if (!Number.isNaN(date.getTime())) {
                    fecha = date
                        .toLocaleString("es-CO", {
                            day: "2-digit",
                            month: "2-digit",
                            year: "numeric",
                            hour: "2-digit",
                            minute: "2-digit",
                        })
                        .toLowerCase();
                }
            }

            /*
             * Buscar en cualquiera de los campos visibles.
             */
            const searchMatch =
                !search ||
                cliente.includes(search) ||
                vehiculo.includes(search) ||
                estado.includes(search) ||
                total.includes(search) ||
                fecha.includes(search);

            /*
             * Filtro independiente de estado.
             */
            const estadoMatch =
                filters.estado === "all" ||
                cotizacion.estado === filters.estado;

            return searchMatch && estadoMatch;
        });
    }, [
        cotizaciones,
        filters.search,
        filters.estado,
    ]);

    /*
     * ============================================================
     * CREAR ORDEN
     * ============================================================
     */
    const handleCrearOrden = async (data) => {
        if (!data) {
            setOrdenModalOpen(false);
            setCotizacionParaOrden(null);
            return;
        }

        setIsLoading(true);

        try {
            await createOrden(data);

            setMessage("Orden creada correctamente");
            setType("success");
            setTitle("Éxito");
            setShowModal(true);

            setOrdenModalOpen(false);
            setCotizacionParaOrden(null);

            /*
             * La cotización pasa a APROBADA.
             */
            try {
                await cambiarEstadoCotizacion(
                    data.cotizacionId,
                    "APROBADA",
                );

                await fetchCotizaciones();
            } catch (error) {
                console.error(error);
            }
        } catch (err) {
            setType("error");
            setTitle("Error");
            setMessage(
                err.message || "Error al crear la orden",
            );
            setShowModal(true);
        } finally {
            setIsLoading(false);
        }
    };

    /*
     * ============================================================
     * GUARDAR COTIZACIÓN
     * ============================================================
     */
    const handleSubmit = async (data) => {
        if (!data) {
            setIsModalOpen(false);
            setSelected(null);
            return;
        }

        setIsLoading(true);

        try {
            if (selected) {
                await updateCotizacion(
                    selected.id,
                    data,
                );

                setMessage(
                    "Cotización actualizada correctamente",
                );
            } else {
                await createCotizacion(data);

                setMessage(
                    "Cotización creada correctamente",
                );
            }

            setType("success");
            setTitle("Éxito");
            setShowModal(true);

            setIsModalOpen(false);
            setSelected(null);

            await fetchCotizaciones();
        } catch (err) {
            setType("error");
            setTitle("Error");
            setMessage(
                err.message || "Error al guardar",
            );
            setShowModal(true);
        } finally {
            setIsLoading(false);
        }
    };

    /*
     * ============================================================
     * ELIMINAR
     * ============================================================
     */
    const handleDelete = async () => {
        if (!selectedCotizacion) return;

        setIsLoading(true);

        try {
            await deleteCotizacion(
                selectedCotizacion.id,
            );

            setType("success");
            setTitle("Éxito");
            setMessage(
                "Cotización eliminada correctamente",
            );
            setShowModal(true);

            await fetchCotizaciones();
        } catch (error) {
            console.error(error);

            setType("error");
            setTitle("Error");
            setMessage(
                "No se pudo eliminar la cotización",
            );
            setShowModal(true);
        } finally {
            setConfirmOpen(false);
            setSelectedCotizacion(null);
            setIsLoading(false);
        }
    };

    /*
     * ============================================================
     * CANCELAR
     * ============================================================
     */
    const handleCancel = async () => {
        if (!cotizacionParaCancelar) return;

        setIsLoading(true);

        try {
            await cambiarEstadoCotizacion(
                cotizacionParaCancelar.id,
                "RECHAZADA",
            );

            setType("success");
            setTitle("Éxito");
            setMessage(
                "Cotización cancelada correctamente",
            );
            setShowModal(true);

            await fetchCotizaciones();
        } catch (error) {
            console.error(error);

            setType("error");
            setTitle("Error");
            setMessage(
                "No se pudo cancelar la cotización",
            );
            setShowModal(true);
        } finally {
            setCancelOpen(false);
            setCotizacionParaCancelar(null);
            setIsLoading(false);
        }
    };

    /*
     * ============================================================
     * APROBAR / CREAR ORDEN
     * ============================================================
     */
    const handleAprobar = (item) => {
        setCotizacionParaOrden(item);
        setOrdenModalOpen(true);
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
                    type={type}
                    onClose={() => setShowModal(false)}
                />
            )}

            <ConfirmModal
                isOpen={confirmOpen}
                title="Eliminar cotización"
                message="¿Deseas eliminar esta cotización?"
                onConfirm={handleDelete}
                onCancel={() => {
                    setConfirmOpen(false);
                    setSelectedCotizacion(null);
                }}
            />

            <ConfirmModal
                isOpen={cancelOpen}
                title="Cancelar cotización"
                message="¿Deseas cancelar esta cotización?"
                onConfirm={handleCancel}
                onCancel={() => {
                    setCancelOpen(false);
                    setCotizacionParaCancelar(null);
                }}
            />

            <FormModal
                isOpen={isModalOpen}
                title={
                    selected
                        ? "Editar Cotización"
                        : "Nueva Cotización"
                }
                onClose={() => {
                    setIsModalOpen(false);
                    setSelected(null);
                }}
            >
                <CotizacionForm
                    onSubmit={handleSubmit}
                    initialData={selected}
                />
            </FormModal>

            <FormModal
                isOpen={ordenModalOpen}
                title="Crear Orden"
                onClose={() => {
                    setOrdenModalOpen(false);
                    setCotizacionParaOrden(null);
                }}
            >
                {cotizacionParaOrden && (
                    <OrdenForm
                        cotizacion={cotizacionParaOrden}
                        onSubmit={handleCrearOrden}
                    />
                )}
            </FormModal>

            <div className={styles.container}>
                <div className={styles.header}>
                    <h1 className={styles.title}>
                        Cotizaciones
                    </h1>

                    <p className={styles.subtitle}>
                        Consulta y administra cotizaciones.
                    </p>
                </div>

                <CotizacionFilters
                    filters={filters}
                    onFilterChange={setFilters}
                    userRole={user?.rol}
                    onNew={() => {
                        setSelected(null);
                        setIsModalOpen(true);
                    }}
                />

                <CotizacionList
                    cotizaciones={filteredCotizaciones}
                    userRole={user?.rol}
                    onEdit={(item) => {
                        setSelected(item);
                        setIsModalOpen(true);
                    }}
                    onDelete={(item) => {
                        setSelectedCotizacion(item);
                        setConfirmOpen(true);
                    }}
                    onCancel={(item) => {
                        setCotizacionParaCancelar(item);
                        setCancelOpen(true);
                    }}
                    onAprobarOrden={(item) => {
                        handleAprobar(item);
                    }}
                />
            </div>
        </>
    );
}
