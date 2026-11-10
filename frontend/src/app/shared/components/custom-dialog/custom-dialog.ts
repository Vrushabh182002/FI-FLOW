import { Component, Inject } from '@angular/core';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { SHARED_IMPORTS } from '../../constants/shared-imports';

@Component({
  imports: [...SHARED_IMPORTS],
  selector: 'app-custom-dialog',
  styleUrl: './custom-dialog.css',
  templateUrl: './custom-dialog.html',
})
export class CustomDialog {

  title: string;
  message: string;

  constructor(public dialogRef: MatDialogRef<CustomDialog>,
    @Inject(MAT_DIALOG_DATA) public data: ConfirmDialogModel) {

    this.title = data.title;
    this.message = data.message;
    this.dialogRef.disableClose = true;

  }

  ngOnInit() {
  }

  onConfirm(): void {
    this.dialogRef.close(true);
  }

  onDismiss(): void {
    this.dialogRef.close(false);
  }

}

export class ConfirmDialogModel {

  constructor(public title: string, public message: string) {
  }
}