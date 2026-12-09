export interface EntInteraccionCrear {
    idClienteRelacionado: number | null;
    idContactoRelacionado: number | null;
    idTipoInteraccion: number;
    fechaInteraccion: string;
    detalle: string;
}
