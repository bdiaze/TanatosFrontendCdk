import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '@/environments/environment';
import { SalTipoContacto } from '../entities/others/sal-tipo-contacto';
import { TipoContacto } from '../entities/models/tipo-contacto';

@Injectable({
    providedIn: 'root',
})
export class TipoContactoDao {
    constructor(private readonly http: HttpClient) {}

    obtenerVigentes(): Observable<SalTipoContacto[]> {
        return this.http.get<SalTipoContacto[]>(environment.tanatosService.apiUrl + '/TipoContacto/Vigentes');
    }

    obtener(): Observable<TipoContacto[]> {
        return this.http.get<TipoContacto[]>(environment.tanatosService.apiUrl + '/TipoContacto/');
    }

    crear(entrada: TipoContacto): Observable<TipoContacto> {
        return this.http.post<TipoContacto>(environment.tanatosService.apiUrl + '/TipoContacto/', entrada);
    }

    actualizar(entrada: TipoContacto): Observable<TipoContacto> {
        return this.http.put<TipoContacto>(environment.tanatosService.apiUrl + '/TipoContacto/', entrada);
    }

    eliminar(id: number): Observable<void> {
        return this.http.delete<void>(environment.tanatosService.apiUrl + `/TipoContacto/${id}`);
    }
}
