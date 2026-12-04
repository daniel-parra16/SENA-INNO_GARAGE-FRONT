import { useEffect, useState } from "react";
import { Filter, Plus } from "lucide-react";
import { SearchBar } from "../../../../components/ui/SearchBar/SearchBar";
import { getTiposVehiculo } from "../../services";
import styles from "./VehiculoFilters.module.css";

const formatEnum = (value) =>
    value
        ? value
              .toLowerCase()
              .split("_")
              .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
              .join(" ")
        : "";

export default function VehiculoFilters({
    filters,
    onFilterChange,
    onNew,
    canCreate = true,
}) {
    const [tipos, setTipos] = useState([]);

    useEffect(() => {
        getTiposVehiculo()
            .then((data) => setTipos(data?.tiposVehiculo || []))
            .catch(() => setTipos([]));
    }, []);

    const handleSearchChange = (value) => {
        onFilterChange({ ...filters, search: value });
    };

    const handleStatusChange = (e) => {
        onFilterChange({ ...filters, status: e.target.value });
    };

    const handleTipoChange = (e) => {
        onFilterChange({ ...filters, tipo: e.target.value });
    };

    return (
        <div className={styles.filtersContainer}>
            <div className={styles.searchBox}>
                <SearchBar
                    placeholder="Buscar por propietario, placa o marca..."
                    onChange={handleSearchChange}
                />
            </div>

            <div className={styles.actionGroup}>
                <div className={styles.filterSelect}>
                    <Filter size={16} />
                    <select
                        className={styles.select}
                        value={filters.tipo || "all"}
                        onChange={handleTipoChange}
                    >
                        <option value="all">Todos los tipos</option>
                        {tipos.map((tipo) => (
                            <option key={tipo} value={tipo}>
                                {formatEnum(tipo)}
                            </option>
                        ))}
                    </select>
                </div>

                <div className={styles.filterSelect}>
                    <Filter size={16} />
                    <select
                        className={styles.select}
                        value={filters.status}
                        onChange={handleStatusChange}
                    >
                        <option value="all">Todos los estados</option>
                        <option value="active">Activos</option>
                        <option value="inactive">Inactivos</option>
                    </select>
                </div>

                {canCreate && (
                    <button className={styles.newVehiculoBtn} onClick={onNew}>
                        <Plus size={18} />
                        Nuevo Vehículo
                    </button>
                )}
            </div>
        </div>
    );
}
