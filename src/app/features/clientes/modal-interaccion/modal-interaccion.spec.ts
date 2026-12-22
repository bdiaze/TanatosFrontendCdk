import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ModalInteraccion } from './modal-interaccion';

describe('ModalInteraccion', () => {
  let component: ModalInteraccion;
  let fixture: ComponentFixture<ModalInteraccion>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ModalInteraccion]
    })
      .compileComponents();

    fixture = TestBed.createComponent(ModalInteraccion);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
