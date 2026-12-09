import { TestBed } from '@angular/core/testing';
import { ContactoDao } from './contacto-dao';

describe('ContactoDao', () => {
  let service: ContactoDao;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(ContactoDao);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
