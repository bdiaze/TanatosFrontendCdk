import { environment } from '@/environments/environment';
import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { SalInteraccion } from '../entities/others/sal-interaccion';
import { EntInteraccionCrear } from '../entities/others/ent-interaccion-crear';
import { EntInteraccionActualizar } from '../entities/others/ent-interaccion-actualizar';

@Injectable({
    providedIn: 'root',
})
export class InteraccionDao {
    constructor(private readonly http: HttpClient) {}

    obtenerVigentesPorCliente(idNegocio: number, idCliente: number): Observable<SalInteraccion[]> {
        return this.http.get<SalInteraccion[]>(environment.tanatosService.apiUrl + `/Interaccion/${idNegocio}/${idCliente}`);
    }

    crear(idNegocio: number, idCliente: number, entrada: EntInteraccionCrear): Observable<SalInteraccion> {
        return this.http.post<SalInteraccion>(environment.tanatosService.apiUrl + `/Interaccion/${idNegocio}/${idCliente}`, entrada);
    }

    actualizar(idNegocio: number, idCliente: number, entrada: EntInteraccionActualizar): Observable<SalInteraccion> {
        return this.http.put<SalInteraccion>(environment.tanatosService.apiUrl + `/Interaccion/${idNegocio}/${idCliente}`, entrada);
    }

    eliminar(idNegocio: number, idCliente: number, idInteraccion: number): Observable<void> {
        return this.http.delete<void>(environment.tanatosService.apiUrl + `/Interaccion/${idNegocio}/${idCliente}/${idInteraccion}`);
    }
}
