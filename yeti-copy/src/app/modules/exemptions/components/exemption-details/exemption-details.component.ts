import { Component, Inject, OnInit } from '@angular/core';
import { MatDialog, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { lastValueFrom } from 'rxjs';

import { ExemptionCertificateModel } from '../../models/exemption-certificate.model';
import { DocumentsService } from 'src/app/modules/documents/services/documents.service';
import { DocumentFileInfo } from 'src/app/modules/documents/models/document.model';
import { ExemptionCertificatesService } from '../../services/exemption-certificates.service';
import { ExemptionEditComponent } from '../exemption-edit/exemption-edit.component';
import { ExemptionChangeStatusComponent } from './exemption-change-status/exemption-change-status.component';

interface ModalData {
  exemption: ExemptionCertificateModel;
}

@Component({
  selector: 'app-exemption-details',
  templateUrl: './exemption-details.component.html',
  styleUrls: ['./exemption-details.component.scss']
})
export class ExemptionDetailsComponent implements OnInit {

  exemption: ExemptionCertificateModel;

  loading: boolean;
  errorMessage: string;
  now = Math.round(new Date().getTime() / 1000);

  constructor(private dialogRef: MatDialogRef<ExemptionDetailsComponent>, private editDialog: MatDialogRef<any>, @Inject(MAT_DIALOG_DATA) public modalData: ModalData,
              private documentsService: DocumentsService, private exemptionsService: ExemptionCertificatesService, private dialog: MatDialog) { }

  ngOnInit(): void {
    this.exemption = this.modalData.exemption;
  }

  close(): void {
    this.dialogRef.close(this.exemption);
  }

  openFile(file) {
    this.documentsService.getDocumentInfo(file.id).toPromise().then((docInfo: DocumentFileInfo) => {
      window.open(docInfo.url, '_blank');
    });
  }

  updateStatus(action: string) {
    const dialog = this.dialog.open(ExemptionChangeStatusComponent, {
      panelClass: 'dialog-size-small',
      disableClose: true,
      data: {
        exemption: this.exemption,
        action
      }
    });
    lastValueFrom(dialog.afterClosed()).then((updatedExemption: ExemptionCertificateModel) => {
      if (updatedExemption) {
        this.exemption = updatedExemption;
      }
    });
  }

  showExemptionEdit(exemption: ExemptionCertificateModel) {
    this.editDialog = this.dialog.open(ExemptionEditComponent, {
      disableClose: true,
      data: { exemption }
    });

    this.editDialog.afterClosed().subscribe((changedExemption?: ExemptionCertificateModel | undefined) => {
      if (changedExemption) {
        this.exemption = changedExemption;
      }
    });
  }
}
