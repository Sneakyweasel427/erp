import { Component, OnDestroy, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { MatDialog } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { Subscription } from 'rxjs';

import { AdjustmentsService } from '../../../services';
import { AdjustmentModel } from '../../../models';
import { AuthService } from '../../../../../core/services';
import { AdjustmentDetailsService } from '../adjustment-details.service';
import { DialogComponent } from '../../../../../shared/components/dialog/dialog.component';
import { AdjustmentEditBasicInfoComponent } from './adjustment-edit-basic-info/adjustment-edit-basic-info.component';
import { AdjustmentEditItemsComponent } from './adjustment-edit-items/adjustment-edit-items.component';
import { ConfirmActionComponent } from '../../../../../shared/components/confirm-action/confirm-action.component';

@Component({
  selector: 'app-adjustment-information',
  templateUrl: './adjustment-information.component.html',
  styleUrls: ['./adjustment-information.component.scss']
})
export class AdjustmentInformationComponent implements OnInit, OnDestroy {

  loading: boolean;
  adjustment: AdjustmentModel;
  adjustmentDetailsSubscription: Subscription;

  showMidColumn: boolean;
  printTemplates: any[];

  constructor(private route: ActivatedRoute, private router: Router, private pageService: AdjustmentDetailsService,
              public authService: AuthService, private dialog: MatDialog, private adjustmentsService: AdjustmentsService,
              private snackBar: MatSnackBar) { }

  ngOnInit() {
    this.loading = true;

    this.adjustmentsService.getAdjustmentsSettings().toPromise().then((adjustmentSettings: any) => {
      this.printTemplates = adjustmentSettings.printTemplates
    });

    this.adjustmentDetailsSubscription = this.pageService.adjustmentDetails.subscribe((adjustment: AdjustmentModel) => {
      if (adjustment) {
        this.adjustment = adjustment;
        this.loading = false;
      }
    });
  }

  ngOnDestroy() {
    this.adjustmentDetailsSubscription.unsubscribe();
  }

  _hasEdit(adjustment: AdjustmentModel) {
    if (adjustment.status === 'ENTERED' && this.authService.isAllowed('inventory-adjustments.methods.update')) {
      return true;
    }
  }

  openAdjustmentEditBasicInfoModal() {
    const dialogRef = this.dialog.open(AdjustmentEditBasicInfoComponent, {
      panelClass: 'dialog-size-medium',
      disableClose: true,
      data: {adjustment: this.adjustment}
    });

    dialogRef.afterClosed().subscribe((adjustment?: AdjustmentModel | undefined) => {
      if (adjustment) {
        this.adjustment = adjustment;
        this.pageService.adjustmentDetails.next(adjustment);
      }
    });
  }

  openAdjustmentEditItems() {
    const dialogRef = this.dialog.open(AdjustmentEditItemsComponent, {
      panelClass: 'dialog-size-large',
      disableClose: true,
      data: {adjustment: this.adjustment}
    });

    dialogRef.afterClosed().subscribe((adjustment?: AdjustmentModel | undefined) => {
      if (adjustment) {
        this.adjustment = adjustment;
        this.pageService.adjustmentDetails.next(adjustment);
      }
    });
  }

  postAdjustment() {
    this.dialog.open(DialogComponent, {
      panelClass: 'dialog-size-small',
      disableClose: true,
      data: {
        header: 'Post adjustment',
        content: '<span class="fs-18">Are you sure you want to change this adjustment\'s status to Posted?</span>',
        panelClass: 'dialog-size-small',
        buttons: [
          { text: 'No', cssClass: 'bg-primary-100', role: 'cancel' },
          { text: 'Yes', color: 'accent', handler: () => {
              this.loading = true;
              this.adjustmentsService.post(this.adjustment).toPromise().then((responseAdjustment) => {
                this.pageService.adjustmentDetails.next(responseAdjustment);
              }).catch(() => {
                this.snackBar.open('There was an error. Please try again later.', null, { duration: 7000, panelClass: ['bg-danger', 'text-white']});
              }).finally(() => this.loading = false);
            }
          }
        ]
      }
    });
  }

  cancelAdjustment() {
    const dialogRef = this.dialog.open(ConfirmActionComponent, {
      data: {
        header: 'Cancel Adjustment',
        pattern: 'cancel',
        patternLabel: 'Type "cancel" to cancel this adjustment.'
      },
      disableClose: true
    });

    dialogRef.afterClosed().subscribe((data) => {
      if (data) {
        this.loading = true;
        this.adjustmentsService.cancel(this.adjustment).toPromise().then(() => {
          this.router.navigate([`inventory/adjustments/list`], {});
        }).catch(() => {
          this.snackBar.open('There was an error. Please try again later.', null, { duration: 7000, panelClass: ['bg-danger', 'text-white']});
        }).finally(() => this.loading = false);
      }
    });
  }

}
