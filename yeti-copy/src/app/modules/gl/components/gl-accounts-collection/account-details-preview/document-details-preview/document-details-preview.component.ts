import {Component, Inject, OnInit} from '@angular/core';
import {MAT_DIALOG_DATA, MatDialogRef} from '@angular/material/dialog';

interface ModalData {
  document: any;
}
@Component({
  selector: 'app-document-details-preview',
  templateUrl: './document-details-preview.component.html'
})
export class DocumentDetailsPreviewComponent implements OnInit {

  document: any;

  constructor(private dialogRef: MatDialogRef<DocumentDetailsPreviewComponent>, @Inject(MAT_DIALOG_DATA) public modalData: ModalData) { }

  ngOnInit(): void {
    this.document = this.modalData.document;
  }

  close() {
    this.dialogRef.close();
  }

}
