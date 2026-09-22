import { useEffect, useState } from "react";
import { RotateCcw, Plus } from "lucide-react";
import styles from "./CotizacionFilters.module.css";
import { getEstadosCotizacion } from "../../services";

export default function CotizacionFilters({
    filters,
    onFilterChange,
    onNew,
    userRole,
}) {
    const [estados, setEstados] = useState([]);

    useEffect(() => {
        getEstadosCotizacion()
            .then(setEstados)
            .catch((error) => {
                console.error(error);
            });
    }, []);

    const handleSearchChange = (e) => {
        onFilterChange({
            ...filters,
            search: e.target.value,
            page: 0,
        });
    };

    const handleEstadoChange = (e) => {
        onFilterChange({
            ...filters,
            estado: e.target.value,
            page: 0,
        });
    };

    const handleReset = () => {
        onFilterChange({
            search: "",
            estado: "all",
            page: 0,
            size: 20,
        });
    };

    return (
        <div className={styles.filtersContainer}>
            <div className={styles.searchBox}>
                <input
                    className={styles.searchInput}
                    type="text"
                    value={filters.search}
                    placeholder="Buscar por cliente, vehículo, estado, total o fecha..."
                    onChange={handleSearchChange}
                />
            </div>

            <div className={styles.actions}>
                <select
                    className={styles.select}
                    value={filters.estado}
                    onChange={handleEstadoChange}
                >
                    <option value="all">
                        Todos los estados
                    </option>

                    {estados.map((e) => (
                        <option
                            key={e.value}
                            value={e.value}
                        >
                            {e.label}
                        </option>
                    ))}
                </select>

                <button
                    className={styles.resetBtn}
                    title="Limpiar filtros"
                    onClick={handleReset}
                >
                    <RotateCcw size={16} />
                </button>

                {userRole !== "cliente" && (
                    <button
                        className={styles.newBtn}
                        onClick={onNew}
                    >
                        <Plus size={16} />
                        Nueva cotización
                    </button>
                )}
            </div>
        </div>
    );
}
