import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CustomGrid } from './custom-grid';

describe('CustomGrid', () => {
  let component: CustomGrid;
  let fixture: ComponentFixture<CustomGrid>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CustomGrid],
    }).compileComponents();

    fixture = TestBed.createComponent(CustomGrid);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
