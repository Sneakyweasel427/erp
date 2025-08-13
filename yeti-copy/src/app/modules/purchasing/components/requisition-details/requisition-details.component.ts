import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatDialog } from '@angular/material/dialog';
import { Router } from '@angular/router';

import { RequisitionModel } from '../../models/requisition.model';
import { RequisitionsService } from '../../services/requisitions.service';
import { AuthService } from '../../../../core/services';
import { DialogComponent } from '../../../../shared/components/dialog/dialog.component';
import { RequisitionEditBasicInfoComponent } from './requisition-edit-basic-info/requisition-edit-basic-info.component';
import { RequisitionEditItemsComponent } from './requisition-edit-items/requisition-edit-items.component';
import { tap } from 'rxjs';


@Component({
  selector: 'app-requisition-details',
  templateUrl: './requisition-details.component.html',
  styleUrls: ['./requisition-details.component.scss']
})
export class RequisitionDetailsComponent implements OnInit {
  private _requisition: RequisitionModel;
  @Input() set requisition(value: RequisitionModel | undefined | null) {
    this._requisition = value;
    this.loading = !value;
  }

  get requisition(): RequisitionModel {
    return this._requisition;
  }

  @Output() updated: EventEmitter<RequisitionModel> = new EventEmitter();

  loading: boolean;
  showMidColumn: boolean;
  printTemplates: any[];

  constructor(private requisitionService: RequisitionsService, private snackBar: MatSnackBar,
              public authService: AuthService, private dialog: MatDialog, private router: Router) {}

  ngOnInit() {
    this.loading = true;
    this.requisitionService.getRequisitionsSettings().pipe(tap((requisitionSettings:any) => this.printTemplates = requisitionSettings.printTemplates)).toPromise().then(() => {
      this.loading = false;
    })
  }

  approveReq() {
    this.loading = true;
    this.requisitionService.approveRequisition(this.requisition._id).toPromise().then((requisition) => {
      this._requisition = requisition;
      this.updated.emit(this.requisition);
      this.loading = false;
    }).catch((res) => this.snackBar.open(res.error.message || 'There was an error', '', {duration: 3000})).finally(() => this.loading = false);
  }

  cancelReq() {
    this.loading = true;
    this.requisitionService.cancelRequisition(this.requisition._id).toPromise().then((requisition) => {
      this._requisition = requisition;
      this.updated.emit(this.requisition);
      this.loading = false;
    }).catch((res) => this.snackBar.open(res.error.message || 'There was an error', '', {duration: 3000})).finally(() => this.loading = false);
  }

  approveRequisition() {
    this.dialog.open(DialogComponent, {
      disableClose: true,
      data: {
        header: 'Approve Requisition',
        content: 'Press Ok to Approve Requisition ' + this.requisition._id,
        buttons: [
          {
            text: 'Cancel', cssClass: 'bg-primary-400', role: 'cancel', handler: () => {
              this.dialog.closeAll();
            }
          },
          {text: 'Ok', color: 'accent', handler: () => this.approveReq()}
        ]
      },
    });
  }

  cancelRequisition() {
    this.dialog.open(DialogComponent, {
      disableClose: true,
      data: {
        header: 'Cancel Requisition',
        content: 'Press Ok to Cancel Requisition ' + this.requisition._id,
        buttons: [
          {
            text: 'Cancel', cssClass: 'bg-primary-400', role: 'cancel', handler: () => {
              this.dialog.closeAll();
            }
          },
          {text: 'Ok', color: 'accent', handler: () => this.cancelReq()}
        ]
      },
    });
  }

  transformInPurchaseOrder() {
    this.snackBar.open(`Feature coming soon.`, null, { duration: 3000, panelClass: ['bg-white', 'text-black'] });
  }

  openRequisitionEditModal() {
    const dialogRef = this.dialog.open(RequisitionEditBasicInfoComponent, {
      panelClass: 'dialog-size-medium',
      disableClose: true,
      data: { requisition: this.requisition }
    });

    dialogRef.afterClosed().subscribe((requisition?: RequisitionModel | undefined) => {
      if (requisition) {
        this._requisition = requisition;
        this.updated.emit(this.requisition);
      }
    });
  }

  openRequisitionEditItems() {
    const dialogRef = this.dialog.open(RequisitionEditItemsComponent, {
      panelClass: 'dialog-size-large',
      disableClose: true,
      data: { requisition: this.requisition }
    });

    dialogRef.afterClosed().subscribe((requisition?: RequisitionModel | undefined) => {
      if (requisition) {
        this.requisition = requisition;
        this.updated.emit(this.requisition);
      }
    });
  }
}
