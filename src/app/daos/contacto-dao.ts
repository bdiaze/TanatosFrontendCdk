import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { SalContacto } from '../entities/others/sal-contacto';
import { environment } from '@/environments/environment';
import { EntContactoCrear } from '../entities/others/ent-contacto-crear';
import { EntContactoActualizar } from '../entities/others/ent-contacto-actualizar';

@Injectable({
    providedIn: 'root',
})
export class ContactoDao {
    constructor(private readonly http: HttpClient) {}

    obtenerVigentesPorCliente(idNegocio: number, idCliente: number): Observable<SalContacto[]> {
        return this.http.get<SalContacto[]>(environment.tanatosService.apiUrl + `/Contacto/${idNegocio}/${idCliente}`);
    }

    crear(idNegocio: number, idCliente: number, entrada: EntContactoCrear): Observable<SalContacto> {
        return this.http.post<SalContacto>(environment.tanatosService.apiUrl + `/Contacto/${idNegocio}/${idCliente}`, entrada);
    }

    actualizar(idNegocio: number, idCliente: number, entrada: EntContactoActualizar): Observable<SalContacto> {
        return this.http.put<SalContacto>(environment.tanatosService.apiUrl + `/Contacto/${idNegocio}/${idCliente}`, entrada);
    }

    eliminar(idNegocio: number, idCliente: number, idContacto: number): Observable<void> {
        return this.http.delete<void>(environment.tanatosService.apiUrl + `/Contacto/${idNegocio}/${idCliente}/${idContacto}`);
    }
}
