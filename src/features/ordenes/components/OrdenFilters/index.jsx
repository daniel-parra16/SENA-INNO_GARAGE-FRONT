import { useEffect, useState } from "react";
import { RotateCcw } from "lucide-react";
import { SearchBar } from "../../../../components/ui/SearchBar/SearchBar";
import styles from "./OrdenFilters.module.css";
import { getEstadosOrden } from "../../services";

export default function OrdenFilters({
  filters,
  onFilterChange,
}) {
  const [estados, setEstados] = useState([]);

  useEffect(() => {
    getEstadosOrden()
      .then(setEstados)
      .catch((error) => {
        console.error(error);
      });
  }, []);

  const handleSearchChange = (value) => {
    onFilterChange({
      ...filters,
      search: value,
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

  const handleResetFilters = () => {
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
        <SearchBar
          placeholder="Buscar por cliente, documento, vehículo, mecánico, estado, total o fecha..."
          onChange={handleSearchChange}
          value={filters.search}
        />
      </div>

      <div className={styles.actionGroup}>
        <div className={styles.selectWrapper}>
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
        </div>

        <button
          className={styles.resetBtn}
          title="Limpiar filtros"
          onClick={handleResetFilters}
        >
          <RotateCcw size={16} />
        </button>
      </div>
    </div>
  );
}
