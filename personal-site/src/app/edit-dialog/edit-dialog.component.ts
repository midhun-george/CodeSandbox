import { Component, Inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';

@Component({
  selector: 'app-edit-dialog',
  templateUrl: './edit-dialog.component.html',
  styleUrls: ['./edit-dialog.component.css']
})
export class EditDialogComponent {
  constructor(
    public dialogRef: MatDialogRef<EditDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any // This "data" is the image object you passed in
  ) {}

  onSave(): void {
    this.dialogRef.close(this.data); // Sends the updated data back to the gallery
  }

  onCancel(): void {
    this.dialogRef.close();
  }
}