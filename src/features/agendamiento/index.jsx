import { useEffect, useState } from "react";
import AgendamientoList from "./components/AgendamientoList";
import AgendamientoFilters from "./components/AgendamientoFilters";
import AgendamientoForm from "./components/AgendamientoForm";
import LoadingModal from "../../components/ui/LoadingModal/LoadingModal";
import Modal from "../../components/ui/Modal/modal";
import ConfirmModal from "../../components/ui/ConfirmModal/ConfirmModal";
import FormModal from "../../components/ui/Modal/FormModal";
import {
    getAllAgendamientos,
    getAgendamientosByUser,
    createAgendamiento,
    updateAgendamiento,
    changeAgendamientoEstado,
    deleteAgendamiento,
} from "./services";
import { createCotizacion } from "../cotizaciones/services";
import styles from "./AgendamientoView.module.css";
import CotizacionForm from "../cotizaciones/components/CotizacionForm";
import { useAuth } from "../../store/authContext";

export default function AgendamientoView() {
    const [agendamientos, setAgendamientos] = useState([]);

    const [filters, setFilters] = useState({
        search: "",
        estado: "all",
        page: 0,
        size: 20,
    });

    const [selected, setSelected] = useState(null);
    const [isModalOpen, setIsModalOpen] = useState(false);

    const [isLoading, setIsLoading] = useState(false);
    const [showModal, setShowModal] = useState(false);

    const [message, setMessage] = useState("");
    const [title, setTitle] = useState("");
    const [type, setType] = useState("info");

    const [confirmOpen, setConfirmOpen] = useState(false);
    const [itemToDelete, setItemToDelete] = useState(null);

    const { user } = useAuth();

    const [cotizacionModalOpen, setCotizacionModalOpen] = useState(false);
    const [agendamientoParaCotizar, setAgendamientoParaCotizar] =
        useState(null);

    // =========================================================
    // FETCH
    // =========================================================

    const fetchAgendamientos = async () => {
        setIsLoading(true);

        try {
            if (user?.rol === "cliente") {
                const data = await getAgendamientosByUser();

                setAgendamientos(
                    Array.isArray(data)
                        ? data
                        : data?.contenido || [],
                );
            } else {
                const params = {
                    page: filters.page,
                    size: filters.size,
                };

                // IMPORTANTE:
                // Ya NO enviamos filters.search al backend.
                // La búsqueda se hará completamente en el frontend.

                if (filters.estado && filters.estado !== "all") {
                    params.estado = filters.estado;
                }

                const data = await getAllAgendamientos(params);

                setAgendamientos(data?.contenido || []);
            }
        } catch (error) {
            setType("error");
            setTitle("Error");
            setMessage("No se pudieron cargar los agendamientos");
            setShowModal(true);
        } finally {
            setIsLoading(false);
        }
    };

    // =========================================================
    // CARGA INICIAL / CAMBIO DE ESTADO
    // =========================================================

    useEffect(() => {
        if (!user) return;

        fetchAgendamientos();
    }, [user, filters.page, filters.size, filters.estado]);

    // =========================================================
    // FILTRO DE TEXTO EN FRONTEND
    // =========================================================

    const filteredAgendamientos = agendamientos.filter((item) => {
        const search = filters.search.trim().toLowerCase();

        // Si no hay texto, muestra todos
        if (!search) {
            return true;
        }

        const cliente =
            `${item.usuarioNombres ?? ""} ${item.usuarioApellidos ?? ""}`;

        const usuarioId = String(item.usuarioId ?? "");

        const placa = String(item.placaVehiculo ?? "");

        const marca = String(item.vehiculoMarca ?? "");

        const modelo = String(item.vehiculoModelo ?? "");

        const estado = String(item.estado ?? "");

        const estadoLabel = {
            PENDIENTE: "pendiente",
            CONFIRMADO: "confirmado",
            SE_PRESENTA: "se presenta",
            NO_SE_PRESENTA: "no se presenta",
            CANCELADO: "cancelado",
        }[item.estado] ?? estado;

        return (
            cliente.toLowerCase().includes(search) ||
            usuarioId.toLowerCase().includes(search) ||
            placa.toLowerCase().includes(search) ||
            marca.toLowerCase().includes(search) ||
            modelo.toLowerCase().includes(search) ||
            estado.toLowerCase().includes(search) ||
            estadoLabel.toLowerCase().includes(search)
        );
    });

    // =========================================================
    // NO PRESENTADO
    // =========================================================

    const handleNoShow = async (id) => {
        setIsLoading(true);

        try {
            await changeAgendamientoEstado(id, "NO_SE_PRESENTA");

            setMessage("Registrado como no presentado");
            setType("success");
            setTitle("Éxito");
            setShowModal(true);

            await fetchAgendamientos();
        } catch {
            setType("error");
            setTitle("Error");
            setMessage("No se pudo actualizar el estado");
            setShowModal(true);
        } finally {
            setIsLoading(false);
        }
    };

    // =========================================================
    // GUARDAR AGENDAMIENTO
    // =========================================================

    const handleSubmit = async (agendamiento) => {
        if (!agendamiento) {
            setIsModalOpen(false);
            setSelected(null);
            return;
        }

        setIsLoading(true);

        try {
            if (selected) {
                await updateAgendamiento(selected.id, agendamiento);
                setMessage("Agendamiento actualizado correctamente");
            } else {
                await createAgendamiento(agendamiento);
                setMessage("Agendamiento creado correctamente");
            }

            setType("success");
            setTitle("Éxito");
            setShowModal(true);

            setIsModalOpen(false);
            setSelected(null);

            await fetchAgendamientos();
        } catch (err) {
            setType("error");
            setTitle("Error");
            setMessage(err.message || "Error al guardar");
            setShowModal(true);
        } finally {
            setIsLoading(false);
        }
    };

    // =========================================================
    // COTIZACIÓN
    // =========================================================

    const handleCotizacionSubmit = async (data) => {
        if (!data) {
            setCotizacionModalOpen(false);
            setAgendamientoParaCotizar(null);
            return;
        }

        setIsLoading(true);

        try {
            await createCotizacion({
                ...data,
                agendamientoId: agendamientoParaCotizar.id,
            });

            await changeAgendamientoEstado(
                agendamientoParaCotizar.id,
                "SE_PRESENTA",
            );

            setMessage("Cotización creada correctamente");
            setType("success");
            setTitle("Éxito");
            setShowModal(true);

            setCotizacionModalOpen(false);
            setAgendamientoParaCotizar(null);

            await fetchAgendamientos();
        } catch (err) {
            setType("error");
            setTitle("Error");
            setMessage(err.message || "Error al crear la cotización");
            setShowModal(true);
        } finally {
            setIsLoading(false);
        }
    };

    // =========================================================
    // ELIMINAR
    // =========================================================

    const handleDelete = async () => {
        if (!itemToDelete) return;

        setIsLoading(true);

        try {
            await deleteAgendamiento(itemToDelete.id);

            setMessage("Agendamiento eliminado correctamente");
            setTitle("Éxito");
            setType("success");
            setShowModal(true);

            await fetchAgendamientos();
        } catch {
            setType("error");
            setTitle("Error");
            setMessage("No se pudo eliminar el agendamiento");
            setShowModal(true);
        } finally {
            setItemToDelete(null);
            setConfirmOpen(false);
            setIsLoading(false);
        }
    };

    // =========================================================
    // CANCELAR
    // =========================================================

    const handleCancel = async () => {
        if (!itemToDelete) return;

        setIsLoading(true);

        try {
            await changeAgendamientoEstado(
                itemToDelete.id,
                "CANCELADO",
            );

            setMessage("Agendamiento cancelado correctamente");
            setTitle("Éxito");
            setType("success");
            setShowModal(true);

            await fetchAgendamientos();
        } catch {
            setType("error");
            setTitle("Error");
            setMessage("No se pudo cancelar el agendamiento");
            setShowModal(true);
        } finally {
            setItemToDelete(null);
            setConfirmOpen(false);
            setIsLoading(false);
        }
    };

    // =========================================================
    // LLEGADA
    // =========================================================

    const handleLlegada = (item) => {
        setAgendamientoParaCotizar(item);
        setCotizacionModalOpen(true);
    };

    // =========================================================
    // RENDER
    // =========================================================

    return (
        <>
            {isLoading && <LoadingModal mensaje="Procesando..." />}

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
                title={
                    user?.rol === "cliente"
                        ? "Cancelar agendamiento"
                        : "Eliminar agendamiento"
                }
                message={
                    user?.rol === "cliente"
                        ? "¿Deseas cancelar este agendamiento?"
                        : "¿Deseas eliminar este agendamiento?"
                }
                onConfirm={
                    user?.rol === "cliente"
                        ? handleCancel
                        : handleDelete
                }
                onCancel={() => setConfirmOpen(false)}
            />

            <FormModal
                isOpen={isModalOpen}
                title={
                    selected
                        ? "Editar Agendamiento"
                        : "Nuevo Agendamiento"
                }
                onClose={() => {
                    setIsModalOpen(false);
                    setSelected(null);
                }}
            >
                <AgendamientoForm
                    onSubmit={handleSubmit}
                    initialData={selected}
                />
            </FormModal>

            <FormModal
                isOpen={cotizacionModalOpen}
                title="Nueva Cotización"
                onClose={() => {
                    setCotizacionModalOpen(false);
                    setAgendamientoParaCotizar(null);
                }}
            >
                <CotizacionForm
                    onSubmit={handleCotizacionSubmit}
                    desdeAgendamiento={true}
                />
            </FormModal>

            <div className={styles.container}>
                <div className={styles.header}>
                    <h1 className={styles.title}>Agendamientos</h1>

                    <p className={styles.subtitle}>
                        Administra citas y entradas de servicio.
                    </p>
                </div>

                <AgendamientoFilters
                    filters={filters}
                    onFilterChange={setFilters}
                    onNew={() => {
                        setSelected(null);
                        setIsModalOpen(true);
                    }}
                />

                <AgendamientoList
                    agendamientos={filteredAgendamientos}
                    userRole={user?.rol}
                    onEdit={(item) => {
                        setSelected(item);
                        setIsModalOpen(true);
                    }}
                    onDelete={(item) => {
                        setItemToDelete(item);
                        setConfirmOpen(true);
                    }}
                    onLlegada={handleLlegada}
                    onNoShow={handleNoShow}
                />
            </div>
        </>
    );
}
