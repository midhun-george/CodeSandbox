import { Component, EventEmitter, Output, ChangeDetectorRef, ViewChild, ElementRef, NgZone } from '@angular/core';
import { CommonModule } from '@angular/common';

declare const Tesseract: any;

export interface ExtractedOcrResult {
  rawText: string;
  lines: string[];
  confidence: number;
}

@Component({
  selector: 'app-ocr-extractor',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './ocr-extractor.component.html',
  styleUrls: ['./ocr-extractor.component.css']
})
export class OcrExtractorComponent {
  @Output() textExtracted = new EventEmitter<ExtractedOcrResult>();
  @ViewChild('fileInput') fileInputRef!: ElementRef<HTMLInputElement>;

  isProcessing: boolean = false;
  statusMessage: string = '';
  extractedResult: ExtractedOcrResult | null = null;

  constructor(
    private cdr: ChangeDetectorRef,
    private ngZone: NgZone
  ) {}

  triggerFileInput(): void {
    if (this.isProcessing) return;
    this.fileInputRef.nativeElement.click();
  }

  async handleFileUpload(event: Event): Promise<void> {
    const input = event.target as HTMLInputElement;
    if (!input.files || input.files.length === 0) return;

    const file = input.files[0];

    this.ngZone.run(() => {
      this.isProcessing = true;
      this.statusMessage = 'Reading image...';
      this.extractedResult = null; // Clear previous output
      this.cdr.detectChanges();
    });

    try {
      if (typeof Tesseract === 'undefined') {
        throw new Error('Tesseract script CDN is not loaded in index.html');
      }

      const result = await Tesseract.recognize(file, 'eng', {
        logger: (m: any) => {
          if (m.status === 'recognizing text') {
            this.ngZone.run(() => {
              this.statusMessage = `Processing: ${Math.round(m.progress * 100)}%`;
              this.cdr.detectChanges();
            });
          }
        }
      });

      const rawText = result?.data?.text || '';
      const confidence = result?.data?.confidence || 0;
      const lines = rawText
        .split('\n')
        .map((line: string) => line.trim())
        .filter((line: string) => line.length > 0);

      this.ngZone.run(() => {
        this.statusMessage = 'Extraction complete!';
        this.extractedResult = { rawText, lines, confidence };
        this.textExtracted.emit(this.extractedResult);
      });
    } catch (error) {
      console.error('[OCR Engine Error]:', error);
      this.ngZone.run(() => {
        this.statusMessage = 'Failed to extract text from image.';
      });
    } finally {
      this.ngZone.run(() => {
        this.isProcessing = false;
        this.cdr.detectChanges();
        input.value = '';
      });
    }
  }
}