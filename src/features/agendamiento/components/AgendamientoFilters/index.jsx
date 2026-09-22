import { useEffect, useState } from "react";
import { Plus, RotateCcw } from "lucide-react";
import styles from "./AgendamientoFilters.module.css";
import { getTiposEstado } from "../../services";

export default function AgendamientoFilters({
    filters,
    onFilterChange,
    onNew,
}) {
    const [estados, setEstados] = useState([]);

    const [localSearch, setLocalSearch] = useState(filters.search);

    useEffect(() => {
        setLocalSearch(filters.search);
    }, [filters.search]);

    useEffect(() => {
        const loadEstados = async () => {
            try {
                const data = await getTiposEstado();
                setEstados(data || []);
            } catch (err) {
                console.error("Error cargando estados", err);
            }
        };

        loadEstados();
    }, []);

    const handleSearchChange = (e) => {
        const value = e.target.value;

        setLocalSearch(value);

        onFilterChange({
            ...filters,
            search: value,
            page: 0,
        });
    };

    const handleReset = () => {
        setLocalSearch("");

        onFilterChange({
            ...filters,
            search: "",
            estado: "all",
            page: 0,
        });
    };

    const handleStatusChange = (e) => {
        onFilterChange({
            ...filters,
            estado: e.target.value,
            page: 0,
        });
    };

    return (
        <div className={styles.filtersContainer}>
            <div className={styles.searchGroup}>
                <input
                    className={styles.searchInput}
                    type="text"
                    placeholder="Buscar por cliente, vehículo o estado..."
                    value={localSearch}
                    onChange={handleSearchChange}
                />
            </div>

            <div className={styles.actions}>
                <button
                    className={styles.resetBtn}
                    title="Limpiar filtros"
                    onClick={handleReset}
                >
                    <RotateCcw size={16} />
                </button>

                <select
                    className={styles.select}
                    value={filters.estado}
                    onChange={handleStatusChange}
                >
                    <option value="all">Todos los estados</option>

                    {estados.map((e) => (
                        <option key={e.value} value={e.value}>
                            {e.label}
                        </option>
                    ))}
                </select>

                <button
                    className={styles.newBtn}
                    onClick={onNew}
                >
                    <Plus size={16} />
                    Nuevo agendamiento
                </button>
            </div>
        </div>
    );
}
