import { environment } from '@/environments/environment';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { SalClienteObtenerPorPaginacion } from '../entities/others/sal-cliente-obtener-por-paginacion';
import { EntClienteCrear } from '../entities/others/ent-cliente-crear';
import { SalCliente } from '../entities/others/sal-cliente';
import { EntClienteActualizar } from '../entities/others/ent-cliente-actualizar';

@Injectable({
    providedIn: 'root',
})
export class ClienteDao {
    constructor(private readonly http: HttpClient) {}

    obtenerVigentes(idNegocio: number, primerId: number | null, busqueda: string | null): Observable<SalClienteObtenerPorPaginacion> {
        let params = new HttpParams();
        if (primerId !== null) params = params.set('primerId', primerId);
        if (busqueda !== null) params = params.set('busqueda', busqueda);

        return this.http.get<SalClienteObtenerPorPaginacion>(environment.tanatosService.apiUrl + `/Cliente/${idNegocio}`, { params });
    }

    obtenerPorId(idNegocio: number, idCliente: number): Observable<SalCliente> {
        return this.http.get<SalCliente>(environment.tanatosService.apiUrl + `/Cliente/${idNegocio}/${idCliente}`);
    }

    obtenerVigentesPorCliente(
        idNegocio: number,
        idClientePadre: number,
        primerId: number | null,
        busqueda: string | null,
    ): Observable<SalClienteObtenerPorPaginacion> {
        let params = new HttpParams();
        if (primerId !== null) params = params.set('primerId', primerId);
        if (busqueda !== null) params = params.set('busqueda', busqueda);

        return this.http.get<SalClienteObtenerPorPaginacion>(environment.tanatosService.apiUrl + `/Cliente/${idNegocio}/${idClientePadre}/ObtenerSubclientes`);
    }

    crear(idNegocio: number, entrada: EntClienteCrear): Observable<SalCliente> {
        return this.http.post<SalCliente>(environment.tanatosService.apiUrl + `/Cliente/${idNegocio}`, entrada);
    }

    actualizar(idNegocio: number, entrada: EntClienteActualizar): Observable<SalCliente> {
        return this.http.put<SalCliente>(environment.tanatosService.apiUrl + `/Cliente/${idNegocio}`, entrada);
    }

    eliminar(idNegocio: number, idCliente: number): Observable<void> {
        return this.http.delete<void>(environment.tanatosService.apiUrl + `/Cliente/${idNegocio}/${idCliente}`);
    }
}
