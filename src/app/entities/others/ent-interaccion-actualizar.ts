export interface EntInteraccionActualizar {
    id: number;
    idClienteRelacionado: number | null;
    idContactoRelacionado: number | null;
    idTipoInteraccion: number;
    fechaInteraccion: string;
    detalle: string;
}
