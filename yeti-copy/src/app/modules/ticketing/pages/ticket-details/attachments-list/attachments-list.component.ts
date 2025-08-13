import { Component, Inject } from '@angular/core';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';

import { DocumentFileInfo } from 'src/app/modules/documents/models/document.model';
import { DocumentsService } from 'src/app/modules/documents/services/documents.service';

interface ComponentData {
  documents: {
    id: string;
    name: string;
  }[];
}

@Component({
  selector: 'app-attachments-list',
  templateUrl: './attachments-list.component.html',
  styleUrls: ['./attachments-list.component.scss']
})
export class AttachmentsListComponent {

  constructor(public dialogRef: MatDialogRef<AttachmentsListComponent>, @Inject(MAT_DIALOG_DATA) public data: ComponentData, private documentsService: DocumentsService) { }

  onCancel(): void {
    this.dialogRef.close();
  }

  openAttachedDocument(id: string) {
    this.documentsService.getDocumentInfo(id).subscribe((docInfo: DocumentFileInfo) => {
      window.open(docInfo.url, '_blank');
    });
  }

}
