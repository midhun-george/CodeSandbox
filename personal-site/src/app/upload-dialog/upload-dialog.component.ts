import { Component } from '@angular/core';
import { MatDialogRef } from '@angular/material/dialog';
@Component({
  selector: 'app-upload-dialog',
  templateUrl: './upload-dialog.component.html',
  styleUrls: ['./upload-dialog.component.css']
})

export class UploadDialogComponent {
  constructor(
    // Correct way: inject the REF, not the component itself
    public dialogRef: MatDialogRef<UploadDialogComponent> 
  ) {}
}
