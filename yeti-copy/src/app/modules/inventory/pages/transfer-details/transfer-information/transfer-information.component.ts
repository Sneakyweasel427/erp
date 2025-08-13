import { Component, OnDestroy, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { MatDialog } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { Subscription } from 'rxjs';

import { TransferModel } from '../../../models';
import { TransferDetailsService } from '../transfer-details.service';
import { AuthService } from '../../../../../core/services';
import { TransferEditItemsComponent } from './transfer-edit-items/transfer-edit-items.component';
import { TransferEditBasicInfoComponent } from './transfer-edit-basic-info/transfer-edit-basic-info.component';
import { DialogComponent } from '../../../../../shared/components/dialog/dialog.component';
import { TransfersService } from '../../../services';
import { ConfirmActionComponent } from '../../../../../shared/components/confirm-action/confirm-action.component';

@Component({
  selector: 'app-transfer-info',
  templateUrl: './transfer-information.component.html',
  styleUrls: ['./transfer-information.component.scss']
})
export class TransferInformationComponent implements OnInit, OnDestroy {

  loading: boolean;
  transfer: TransferModel;
  transferDetailsSubscription: Subscription;

  showMidColumn: boolean;
  printTemplates: any[];

  constructor(private route: ActivatedRoute, private router: Router, private pageService: TransferDetailsService,
              public authService: AuthService, private dialog: MatDialog, private transfersService: TransfersService,
              private snackBar: MatSnackBar) { }

  ngOnInit() {
    this.loading = true;
    
    this.transfersService.getTransferSettings().toPromise().then((transferSettings: any) => {
      this.printTemplates = transferSettings.printTemplates
    });

    this.transferDetailsSubscription = this.pageService.transferDetails.subscribe((transfer: TransferModel) => {
      if (transfer) {
        this.transfer = transfer;
        this.loading = false;
      }
    });
  }

  ngOnDestroy() {
    this.transferDetailsSubscription.unsubscribe();
  }

  _hasEdit(transfer: TransferModel) {
    if (transfer.status === 'ENTERED' && this.authService.isAllowed('transfers.methods.update')) {
      return true;
    }
  }

  openTransferEditBasicInfoModal() {
    const dialogRef = this.dialog.open(TransferEditBasicInfoComponent, {
      panelClass: 'dialog-size-medium',
      disableClose: true,
      data: {transfer: this.transfer}
    });

    dialogRef.afterClosed().subscribe((transfer?: TransferModel | undefined) => {
      if (transfer) {
        this.transfer = transfer;
        this.pageService.transferDetails.next(transfer);
      }
    });
  }

  openTransferEditItems() {
    const dialogRef = this.dialog.open(TransferEditItemsComponent, {
      panelClass: 'dialog-size-large',
      disableClose: true,
      data: {transfer: this.transfer}
    });

    dialogRef.afterClosed().subscribe((transfer?: TransferModel | undefined) => {
      if (transfer) {
        this.transfer = transfer;
        this.pageService.transferDetails.next(transfer);
      }
    });
  }

  postTransfer() {
    this.dialog.open(DialogComponent, {
      panelClass: 'dialog-size-small',
      disableClose: true,
      data: {
        header: 'Post transfer',
        content: '<span class="fs-18">Are you sure you want to change this transfer\'s status to Posted?</span>',
        panelClass: 'dialog-size-small',
        buttons: [
          { text: 'No', cssClass: 'bg-primary-100', role: 'cancel' },
          { text: 'Yes', color: 'accent', handler: () => {
              this.loading = true;
              this.transfersService.post(this.transfer).toPromise().then((responseTransfer) => {
                this.pageService.transferDetails.next(responseTransfer);
              }).catch(() => {
                this.snackBar.open('There was an error. Please try again later.', null, { duration: 7000, panelClass: ['bg-danger', 'text-white']});
              }).finally(() => this.loading = false);
            }
          }
        ]
      }
    });
  }

  cancelTransfer() {
    const dialogRef = this.dialog.open(ConfirmActionComponent, {
      disableClose: true,
      data: {
        header: 'Cancel transfer',
        pattern: 'cancel',
        patternLabel: 'Type "cancel" to cancel this transfer'
      }
    });

    dialogRef.afterClosed().subscribe((data) => {
      if (data) {
        this.loading = true;
        this.transfersService.cancel(this.transfer).toPromise().then(() => {
          this.router.navigate([`inventory/transfers/list`], {});
          }).catch(() => {
          this.snackBar.open('There was an error. Please try again later.', null, { duration: 7000, panelClass: ['bg-danger', 'text-white']});
        }).finally(() => this.loading = false);
      }
    });
  }

}
