import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SpeedcubingTimerComponentComponent } from './speedcubing-timer.component.component';

describe('SpeedcubingTimerComponentComponent', () => {
  let component: SpeedcubingTimerComponentComponent;
  let fixture: ComponentFixture<SpeedcubingTimerComponentComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [SpeedcubingTimerComponentComponent]
    });
    fixture = TestBed.createComponent(SpeedcubingTimerComponentComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
