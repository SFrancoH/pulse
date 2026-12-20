import { getCurrentAdminSession } from "@/lib/admin-auth";

type Boleta = {
  empresa_id: string;
  vendedor_user_id: string | null;
  nombre_cliente: string | null;
  telefono_cliente: string | null;
};

export async function datosComprador(boleta: Boleta) {
  const session = await getCurrentAdminSession().catch(() => null);
  const completo = session?.rol === "super_admin" || Boolean(
    session?.empresa_id && session.empresa_id === boleta.empresa_id &&
    (session.rol === "empresa_admin" || session.rol === "oficina_admin" ||
      (session.rol === "vendedor" && session.user_id && session.user_id === boleta.vendedor_user_id))
  );
  const nombre = boleta.nombre_cliente?.trim();
  const telefono = boleta.telefono_cliente?.trim();
  const digits = telefono?.replace(/\D/g, "") || "";
  return {
    nombre_cliente: completo ? nombre : nombre?.split(/\s+/).filter(Boolean).map(p => Array.from(p)[0] + "…").join(" "),
    telefono_cliente: completo ? telefono : digits.length > 4 ? "•••• " + digits.slice(-4) : null,
  };
}
