export function formatearRut(value: string | null | undefined): string {
    if (value === null || value === undefined || value === '') {
        return '';
    }

    const rut = value.replace(/[^0-9kK]/g, '').toUpperCase();

    if (rut.length < 2) {
        return rut;
    }

    const cuerpo = rut.slice(0, -1);
    const dv = rut.slice(-1);

    const cuerpoFormateado = cuerpo.replace(/\B(?=(\d{3})+(?!\d))/g, '.');

    return `${cuerpoFormateado}-${dv}`;
}

export function validarRut(rut: string): boolean {
    const limpio = rut.replace(/\./g, '').replace(/-/g, '').toUpperCase();

    if (!/^\d+[0-9K]$/.test(limpio)) return false;

    const cuerpo = limpio.slice(0, -1);
    const dvIngresado = limpio.slice(-1);

    let suma = 0;
    let multiplicador = 2;

    for (let i = cuerpo.length - 1; i >= 0; i--) {
        suma += Number(cuerpo[i]) * multiplicador;
        multiplicador = multiplicador === 7 ? 2 : multiplicador + 1;
    }

    const resto = 11 - (suma % 11);
    const dvCalculado = resto === 11 ? '0' : resto === 10 ? 'K' : String(resto);
    return dvIngresado === dvCalculado;
}
