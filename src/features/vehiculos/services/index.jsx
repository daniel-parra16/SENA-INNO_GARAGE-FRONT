import { apiFetch } from "../../../api/AuthApi";
// 🔥 Obtener todos
export async function getAllVehiculos() {
    return await apiFetch("/vehiculos", {
        method: "GET",
    });
}

export async function getVehiculosByUser() {
    const auth = JSON.parse(localStorage.getItem("auth"));

    if (!auth?.numDoc) {
        throw new Error("No hay un usuario autenticado.");
    }

    return await apiFetch(`/vehiculos/user/${auth.numDoc}`, {
        method: "GET",
    });
}

// 🔥 Crear
export async function createVehiculo(data) {
    const payload = {
        ...data,
    };

    return await apiFetch("/vehiculos", {
        method: "POST",
        body: payload,
    });
}

// 🔥 Actualizar
export async function updateVehiculo(placa, data) {
    const payload = {
        ...data,
    };

    return await apiFetch(`/vehiculos/${placa}`, {
        method: "PUT",
        body: payload,
    });
}

export async function deleteVehiculo(placa) {
    return await apiFetch(`/vehiculos/${placa}`, {
        method: "DELETE",
    });
}

export async function getVehiculoByUser(user) {
    return await apiFetch(`/vehiculos/${user}`, {
        method: "get",
    });
}

export async function getTiposVehiculo() {
    return await apiFetch("/vehiculos/tipos", {
        method: "GET",
    });
}
