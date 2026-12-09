export interface SalInteraccion {
    id: number;
    idClienteRelacionado: number | null;
    nombreClienteRelacionado: string | null;
    idContactoRelacionado: number | null;
    valorContactoRelacionado: string | null;
    idTipoInteraccion: number | null;
    nombreTipoInteraccion: string | null;
    fechaInteraccion: string;
    detalle: string;
}
