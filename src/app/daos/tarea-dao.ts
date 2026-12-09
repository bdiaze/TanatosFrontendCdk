import { environment } from '@/environments/environment';
import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { SalTarea } from '../entities/others/sal-tarea';
import { EntTareaCrear } from '../entities/others/ent-tarea-crear';
import { EntTareaActualizar } from '../entities/others/ent-tarea-actualizar';

@Injectable({
    providedIn: 'root',
})
export class TareaDao {
    constructor(private readonly http: HttpClient) {}

    obtenerVigentesPorCliente(idNegocio: number, idCliente: number): Observable<SalTarea[]> {
        return this.http.get<SalTarea[]>(environment.tanatosService.apiUrl + `/Tarea/${idNegocio}/${idCliente}`);
    }

    crear(idNegocio: number, idCliente: number, entrada: EntTareaCrear): Observable<SalTarea> {
        return this.http.post<SalTarea>(environment.tanatosService.apiUrl + `/Tarea/${idNegocio}/${idCliente}`, entrada);
    }

    actualizar(idNegocio: number, idCliente: number, idTarea: number, entrada: EntTareaActualizar): Observable<SalTarea> {
        return this.http.put<SalTarea>(environment.tanatosService.apiUrl + `/Tarea/${idNegocio}/${idCliente}/${idTarea}`, entrada);
    }

    completar(idNegocio: number, idCliente: number, idTarea: number): Observable<SalTarea> {
        return this.http.put<SalTarea>(environment.tanatosService.apiUrl + `/Tarea/${idNegocio}/${idCliente}/${idTarea}/Completar`, null);
    }

    eliminar(idNegocio: number, idCliente: number, idTarea: number): Observable<void> {
        return this.http.delete<void>(environment.tanatosService.apiUrl + `/Tarea/${idNegocio}/${idCliente}/${idTarea}`);
    }
}
