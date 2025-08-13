import { Component, Inject } from '@angular/core';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';

import { DocumentFileInfo } from 'src/app/modules/documents/models/document.model';
import { DocumentsService } from 'src/app/modules/documents/services/documents.service';

interface DialogData {
  title: string;
  documents: Partial<DocumentFileInfo>[];
}

@Component({
  selector: 'app-documents-list',
  templateUrl: './documents-list.component.html'
})
export class DocumentsListComponent {

  constructor(public dialogRef: MatDialogRef<DocumentsListComponent>, @Inject(MAT_DIALOG_DATA) public dialogData: DialogData,
              private documentsService: DocumentsService) { }

  onCancel(): void {
    this.dialogRef.close();
  }

  openDocument(document: Partial<DocumentFileInfo>) {
    if (document.url) {
      window.open(document.url, '_blank');
    } else {
      this.documentsService.getDocumentInfo(document._id).toPromise().then((documentInfo: DocumentFileInfo) => {
        window.open(documentInfo.url, '_blank');
      });
    }
  }

  getFileExtension(filename: string) {
    return filename.split('.').pop();
  }
}
