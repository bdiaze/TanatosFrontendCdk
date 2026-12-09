import { TestBed } from '@angular/core/testing';
import { ClienteDao } from './cliente-dao';

describe('ClienteDao', () => {
  let service: ClienteDao;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(ClienteDao);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
