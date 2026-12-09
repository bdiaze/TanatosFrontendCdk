import { SalCliente } from './sal-cliente';

export interface SalClienteObtenerPorPaginacion {
    items: SalCliente[];
    siguienteId: number | null;
}
