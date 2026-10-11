import { ComponentFixture, TestBed } from '@angular/core/testing';
import { LowStockWidget } from './low-stock-widget';

describe('LowStockWidget', () => {
  let component: LowStockWidget;
  let fixture: ComponentFixture<LowStockWidget>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LowStockWidget],
    }).compileComponents();

    fixture = TestBed.createComponent(LowStockWidget);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
