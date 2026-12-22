import { AfterViewInit, Directive, ElementRef, HostListener, Input } from '@angular/core';
import { formatearRut } from '../helpers/rut-helper';

@Directive({
    selector: '[formatoRut]',
})
export class FormatoRut implements AfterViewInit {
    @Input('formatoRut') habilitado: boolean = true;

    constructor(private readonly el: ElementRef<HTMLInputElement>) {}

    ngAfterViewInit(): void {
        if (!this.habilitado) return;
        const input = this.el.nativeElement;
        if (!input.value) return;

        const oldValue = input.value;
        let formatted = this.formatearRut(input.value);
        if (formatted === oldValue) return;
        input.value = formatted;
    }

    @HostListener('input', ['$event'])
    onInput(event: Event) {
        if (!this.habilitado) return;
        if (event && (event as any).isComposing) return;

        const input = event.target as HTMLInputElement;
        if (!input.value) return;

        const oldValue = input.value;
        const oldSelectionStart = input.selectionStart ?? input.value.length;

        const formatted = this.formatearRut(input.value);
        if (formatted === oldValue) return;
        input.value = formatted;

        const delta = input.value.length - oldValue.length;
        const newPos = Math.max(0, Math.min(input.value.length, oldSelectionStart + delta));
        try {
            input.setSelectionRange(newPos, newPos);
        } catch (e) {}

        input.dispatchEvent(new Event('input', { bubbles: true }));
    }

    formatearRut(value: string): string {
        return formatearRut(value);
    }
}
