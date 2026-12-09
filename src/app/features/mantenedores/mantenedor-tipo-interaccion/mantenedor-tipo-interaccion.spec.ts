import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MantenedorTipoInteraccion } from './mantenedor-tipo-interaccion';

describe('MantenedorTipoInteraccion', () => {
  let component: MantenedorTipoInteraccion;
  let fixture: ComponentFixture<MantenedorTipoInteraccion>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MantenedorTipoInteraccion]
    })
      .compileComponents();

    fixture = TestBed.createComponent(MantenedorTipoInteraccion);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
