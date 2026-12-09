export interface EntClienteCrear {
    tipoPersona: number;
    tipoCliente: number;
    rut: string | null;
    nombre: string;
    idClientePadre: number | null;
    observacion: string | null;
}
