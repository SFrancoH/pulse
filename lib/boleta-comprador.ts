type Boleta = {
  estado: string;
  nombre_cliente: string | null;
  telefono_cliente: string | null;
  ciudad_cliente: string | null;
};

export function datosComprador(boleta: Boleta) {
  const disponible = boleta.estado.trim().toLowerCase() === "disponible";
  return {
    nombre_cliente: disponible ? null : boleta.nombre_cliente?.trim(),
    telefono_cliente: disponible ? null : boleta.telefono_cliente?.trim(),
    ciudad_cliente: disponible ? null : boleta.ciudad_cliente?.trim(),
  };
}
