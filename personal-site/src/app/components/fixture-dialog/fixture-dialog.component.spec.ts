import { ComponentFixture, TestBed } from '@angular/core/testing';

import { FixtureDialogComponent } from './fixture-dialog.component';

describe('FixtureDialogComponent', () => {
  let component: FixtureDialogComponent;
  let fixture: ComponentFixture<FixtureDialogComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [FixtureDialogComponent]
    });
    fixture = TestBed.createComponent(FixtureDialogComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
