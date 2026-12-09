import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '@/environments/environment';
import { SalTipoInteraccion } from '../entities/others/sal-tipo-interaccion';
import { TipoInteraccion } from '../entities/models/tipo-interaccion';

@Injectable({
    providedIn: 'root',
})
export class TipoInteraccionDao {
    constructor(private readonly http: HttpClient) {}

    obtenerVigentes(): Observable<SalTipoInteraccion[]> {
        return this.http.get<SalTipoInteraccion[]>(environment.tanatosService.apiUrl + '/TipoInteraccion/Vigentes');
    }

    obtener(): Observable<TipoInteraccion[]> {
        return this.http.get<TipoInteraccion[]>(environment.tanatosService.apiUrl + '/TipoInteraccion/');
    }

    crear(entrada: TipoInteraccion): Observable<TipoInteraccion> {
        return this.http.post<TipoInteraccion>(environment.tanatosService.apiUrl + '/TipoInteraccion/', entrada);
    }

    actualizar(entrada: TipoInteraccion): Observable<TipoInteraccion> {
        return this.http.put<TipoInteraccion>(environment.tanatosService.apiUrl + '/TipoInteraccion/', entrada);
    }

    eliminar(id: number): Observable<void> {
        return this.http.delete<void>(environment.tanatosService.apiUrl + `/TipoInteraccion/${id}`);
    }
}
