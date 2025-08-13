import { Component, OnDestroy, OnInit } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { Router } from '@angular/router';
import { MatSnackBar } from '@angular/material/snack-bar';
import { Subscription } from 'rxjs';

import { ReturnModel } from '../../../models/return.model';
import { AuthService } from '../../../../../core/services';
import { CountriesService } from '../../../../../shared/services';
import { ReturnDetailsService } from '../return-details.service';
import { ReturnEditBasicInfoComponent } from './return-edit-basic-info/return-edit-basic-info.component';
import { ReturnEditItemsComponent } from './return-edit-items/return-edit-items.component';
import { ReturnEditShipUnitsComponent } from './return-edit-ship-units/return-edit-ship-units.component';
import { ReturnsService } from '../../../services/returns.service';
import { DialogComponent } from '../../../../../shared/components/dialog/dialog.component';
import { ReturnFormsService } from '../../../forms/return-forms.service';
import { ReturnApproveComponent } from './return-approve/return-approve.component';
import { ReturnReceiveComponent } from './return-receive/return-receive.component';

@Component({
  selector: 'app-return-information',
  templateUrl: './return-information.component.html',
  styleUrls: ['./return-information.component.scss']
})
export class ReturnInformationComponent implements OnInit, OnDestroy {

  loading: boolean;
  rma: ReturnModel;
  rmaDetailsSubscription: Subscription;

  showMidColumn: boolean;
  printTemplates: any[];

  constructor(private router: Router, public authService: AuthService, public countriesService: CountriesService,
              private pageService: ReturnDetailsService, private returnsService: ReturnsService, private dialog: MatDialog,
              private snackBar: MatSnackBar, private returnFormsService: ReturnFormsService) {}

  ngOnInit() {
    this.loading = true;

    this.returnsService.getRmaSettings().toPromise().then((rmaSettings: any) => {
      this.printTemplates = rmaSettings.printTemplates
    });

    this.rmaDetailsSubscription = this.pageService.rmaDetails.subscribe((rma: ReturnModel) => {
      if (rma) {
        this.rma = rma;
        this.loading = false;
      }
    });
  }

  ngOnDestroy() {
    this.rmaDetailsSubscription.unsubscribe();
  }

  _hasEdit(rma: ReturnModel) {
    return ((rma.status === 'NEW' || rma.status === 'PENDING') && this.authService.isAllowed('returns.methods.update'));
  }

  openRmaEditBasicInfoModal() {
    const dialogRef = this.dialog.open(ReturnEditBasicInfoComponent, {
      panelClass: 'dialog-size-medium',
      disableClose: true,
      data: { rma: this.rma, invoice: this.rma.linked.invoice.id }
    });

    dialogRef.afterClosed().subscribe((rma?: ReturnModel | undefined) => {
      if (rma) {
        this.rma = rma;
        this.pageService.rmaDetails.next(rma);
      }
    });
  }

  openRmaEditItems() {
    const dialogRef = this.dialog.open(ReturnEditItemsComponent, {
      panelClass: 'dialog-size-medium',
      disableClose: true,
      data: {rma: this.rma}
    });

    dialogRef.afterClosed().subscribe((rma?: ReturnModel | undefined) => {
      if (rma) {
        this.rma = rma;
        this.pageService.rmaDetails.next(rma);
      }
    });
  }

  openRmaEditShipUnits() {
    const dialogRef = this.dialog.open(ReturnEditShipUnitsComponent, {
      panelClass: 'dialog-size-medium',
      disableClose: true,
      data: {rma: this.rma}
    });

    dialogRef.afterClosed().subscribe((rma?: ReturnModel | undefined) => {
      if (rma) {
        this.rma = rma;
        this.pageService.rmaDetails.next(rma);
      }
    });
  }

  cancelReturn() {
    this.dialog.open(DialogComponent, {
      panelClass: 'dialog-size-small',
      disableClose: true,
      data: {
        header: 'Cancel return',
        content: '<span class="fs-18">Are you sure you want to change this return\'s status to Canceled?</span>',
        panelClass: 'dialog-size-small',
        buttons: [
          { text: 'No', cssClass: 'bg-primary-100', role: 'cancel' },
          { text: 'Yes', color: 'accent', handler: () => {
              this.loading = true;
              this.returnsService.cancel(this.rma).toPromise().then((responseReturn) => {
                this.pageService.rmaDetails.next(responseReturn);
              }).catch(e => {
                this.snackBar.open('There was an error. Please try again later.', null, { duration: 7000, panelClass: ['bg-danger', 'text-white']});
              }).finally(() => this.loading = false);
            }
          }
        ]
      }
    });
  }

  reopenReturn() {
    this.dialog.open(DialogComponent, {
      panelClass: 'dialog-size-small',
      disableClose: true,
      data: {
        header: 'Reopen return',
        content: '<span class="fs-18">Are you sure you want to reopen this return?</span>',
        panelClass: 'dialog-size-small',
        buttons: [
          { text: 'No', cssClass: 'bg-primary-100', role: 'cancel' },
          { text: 'Yes', color: 'accent', handler: () => {
              this.loading = true;
              this.returnsService.reopen(this.rma).toPromise().then((responseReturn) => {
                this.pageService.rmaDetails.next(responseReturn);
              }).catch(e => {
                this.snackBar.open('There was an error. Please try again later.', null, { duration: 7000, panelClass: ['bg-danger', 'text-white']});
              }).finally(() => this.loading = false);
            }
          }
        ]
      }
    });
  }

  approveReturn() {
    const dialogRef = this.dialog.open(ReturnApproveComponent, {
        panelClass: this.rma.freightcharges === 'VENDOR' ? 'dialog-size-medium' : 'dialog-size-small',
        disableClose: true,
        data: {rma: this.rma, freightCharges: this.rma.freightcharges}
      }
    );
    dialogRef.afterClosed().subscribe((rma?: ReturnModel | undefined) => {
      if (rma) {
        this.rma = rma;
        this.pageService.rmaDetails.next(rma);
      }
    });
  }

  receiveReturn() {
    const dialogRef = this.dialog.open(ReturnReceiveComponent, {
        panelClass: 'dialog-size-medium',
        disableClose: true,
        data: {rma: this.rma}
      }
    );
    dialogRef.afterClosed().subscribe((rma?: ReturnModel | undefined) => {
      if (rma) {
        this.rma = rma;
        this.pageService.rmaDetails.next(rma);
      }
    });
  }

}
