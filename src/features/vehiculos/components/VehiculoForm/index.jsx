import { useState, useEffect } from 'react';
import styles from './VehiculoForm.module.css';
import { getUsuariosSimples } from '../../../usuarios/services';
import { getTiposVehiculo } from '../../services';

const formatEnum = (value) =>
    value
        ? value
              .toLowerCase()
              .split('_')
              .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
              .join(' ')
        : '';

export default function VehiculoForm({ initialData, onSubmit }) {
    const [users, setUsers] = useState([]);
    const [catalogo, setCatalogo] = useState({
        tiposVehiculo: [],
        clasesServicio: [],
        combustibles: [],
    });
    const [form, setForm] = useState({
        numero_documento_propietario: '',
        placa: '',
        marca: '',
        modelo: '',
        anio: '',
        color: '',
        vin: '',
        kilometraje: '',
        tipoVehiculo: '',
        claseServicio: '',
        combustible: ''
    });

    const getUsers = async () => {
        const data = await getUsuariosSimples();
        setUsers(data);

    }

    const getCatalogo = async () => {
        try {
            const data = await getTiposVehiculo();
            setCatalogo({
                tiposVehiculo: data?.tiposVehiculo || [],
                clasesServicio: data?.clasesServicio || [],
                combustibles: data?.combustibles || [],
            });
        } catch (err) {
            console.error('No se pudieron cargar los catálogos de vehículo', err);
        }
    }

    // 🔥 Cargar datos cuando es edición
    useEffect(() => {
        getUsers();
        getCatalogo();
        if (initialData) {
            setForm({
                numero_documento_propietario: initialData.numero_documento_propietario || '',
                placa: initialData.placa || '',
                marca: initialData.marca || '',
                modelo: initialData.modelo || '',
                anio: initialData.anio || '',
                color: initialData.color || '',
                vin: initialData.vin || '',
                kilometraje: initialData.kilometraje || '',
                tipoVehiculo: initialData.tipoVehiculo || '',
                claseServicio: initialData.claseServicio || '',
                combustible: initialData.combustible || '',
                activo: initialData.activo ?? true
            });
        };
    }, [initialData]);

    // 🔥 Manejo de cambios
    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;

        setForm(prev => ({
            ...prev,
            [name]: type === 'checkbox' ? checked : value
        }));
    };

    // 🔥 Submit
    const handleSubmit = (e) => {
        e.preventDefault();

        onSubmit({
            ...form,
            anio: form.anio ? Number(form.anio) : null, // 🔥 aquí conviertes
            kilometraje: form.kilometraje ? Number(form.kilometraje) : null,
            tipoVehiculo: form.tipoVehiculo || null,
            claseServicio: form.claseServicio || null,
            combustible: form.combustible || null
        });
    };

    return (
        <form className={styles.formContainer} onSubmit={handleSubmit}>

            <div className={styles.inputGroup}>

                <div className={styles.field}>
                    <label className={styles.label}>Usuario</label>
                    <select
                        id='numero_documento_propietario'
                        name="numero_documento_propietario"
                        className={styles.input}
                        value={form.numero_documento_propietario}
                        onChange={handleChange}
                        required
                    >
                        <option value="" hidden>Seleccione un usuario</option>
                        {users && users.length > 0
                            ? (users.map((user) => (
                                <option key={user.numeroDocumento} value={user.numeroDocumento}>
                                    {user.nombreCompleto}
                                </option>
                            )))
                            : (
                                <option disabled>No hay usuarios registrados</option>
                            )
                        }
                    </select>
                </div>

                <div className={styles.field}>
                    <label className={styles.label}>Placa</label>
                    <input
                        className={styles.input}
                        name="placa"
                        value={form.placa}
                        onChange={handleChange}
                        required
                    />
                </div>

                <div className={styles.field}>
                    <label className={styles.label}>Marca</label>
                    <input
                        className={styles.input}
                        name="marca"
                        value={form.marca}
                        onChange={handleChange}
                        required
                    />
                </div>

                <div className={styles.field}>
                    <label className={styles.label}>Modelo</label>
                    <input
                        className={styles.input}
                        name="modelo"
                        value={form.modelo}
                        onChange={handleChange}
                        required
                    />
                </div>

                <div className={styles.field}>
                    <label className={styles.label}>Año</label>
                    <input
                        type='text'
                        className={styles.input}
                        name="anio"
                        value={form.anio}
                        onChange={(e) => {
                            const value = e.target.value;

                            // Solo permite números
                            if (/^\d*$/.test(value)) {
                                setForm(prev => ({
                                    ...prev,
                                    anio: value
                                }));
                            }
                        }}
                        required
                    />
                </div>

                <div className={styles.field}>
                    <label className={styles.label}>Color</label>
                    <input
                        className={styles.input}
                        name="color"
                        value={form.color}
                        onChange={handleChange}
                        required
                    />
                </div>

                <div className={styles.field}>
                    <label className={styles.label}>VIN</label>
                    <input
                        className={styles.input}
                        name="vin"
                        value={form.vin}
                        onChange={handleChange}
                        required
                    />
                </div>

                <div className={styles.field}>
                    <label className={styles.label}>Kilometraje</label>
                    <input
                        className={styles.input}
                        name="kilometraje"
                        value={form.kilometraje}
                        onChange={handleChange}
                    />
                </div>

                <div className={styles.field}>
                    <label className={styles.label}>Tipo de vehículo</label>
                    <select
                        className={styles.input}
                        name="tipoVehiculo"
                        value={form.tipoVehiculo}
                        onChange={handleChange}
                    >
                        <option value="">Seleccione un tipo</option>
                        {catalogo.tiposVehiculo.map((tipo) => (
                            <option key={tipo} value={tipo}>
                                {formatEnum(tipo)}
                            </option>
                        ))}
                    </select>
                </div>

                <div className={styles.field}>
                    <label className={styles.label}>Clase de servicio</label>
                    <select
                        className={styles.input}
                        name="claseServicio"
                        value={form.claseServicio}
                        onChange={handleChange}
                    >
                        <option value="">Seleccione una clase</option>
                        {catalogo.clasesServicio.map((clase) => (
                            <option key={clase} value={clase}>
                                {formatEnum(clase)}
                            </option>
                        ))}
                    </select>
                </div>

                <div className={styles.field}>
                    <label className={styles.label}>Combustible</label>
                    <select
                        className={styles.input}
                        name="combustible"
                        value={form.combustible}
                        onChange={handleChange}
                    >
                        <option value="">Seleccione un combustible</option>
                        {catalogo.combustibles.map((combustible) => (
                            <option key={combustible} value={combustible}>
                                {formatEnum(combustible)}
                            </option>
                        ))}
                    </select>
                </div>

            </div>

            {/* 🔹 BOTÓN */}
            <div className={styles.actions}>
                <button type="button" className={styles.cancelBtn} onClick={() => onSubmit(null)}>
                    Cancelar
                </button>
                <button type="submit" className={styles.submitBtn}>
                    {initialData ? 'Actualizar Vehículo' : 'Crear Vehículo'}
                </button>
            </div>

        </form>
    );
}