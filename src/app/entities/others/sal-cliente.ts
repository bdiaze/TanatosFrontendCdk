import { SalContacto } from './sal-contacto';

export interface SalCliente {
    id: number;
    tipoPersona: number; // 1: Persona Natural - 2: Persona Jurídica
    rut: string | null;
    nombre: string;
    observacion: string | null;
    contactos: SalContacto[];
    ultimaInteraccion: string | null;
}
