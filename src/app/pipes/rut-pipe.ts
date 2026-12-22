import { Pipe, PipeTransform } from '@angular/core';
import { formatearRut } from '../helpers/rut-helper';

@Pipe({
    name: 'rut',
})
export class RutPipe implements PipeTransform {
    transform(value: string | null | undefined): string {
        return formatearRut(value);
    }
}
