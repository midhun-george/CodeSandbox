import { ComponentFixture, TestBed } from '@angular/core/testing';

import { OcrExtractorComponent } from './ocr-extractor.component';

describe('OcrExtractorComponent', () => {
  let component: OcrExtractorComponent;
  let fixture: ComponentFixture<OcrExtractorComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [OcrExtractorComponent]
    });
    fixture = TestBed.createComponent(OcrExtractorComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
