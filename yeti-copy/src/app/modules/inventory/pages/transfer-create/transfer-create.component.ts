import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { MatDialog } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { forkJoin, merge, Subscription, tap } from 'rxjs';

import { ItemLocationModel, TransferModel } from '../../models';
import { LayoutService } from '../../../../layout/layout.service';
import { TransferFormsService } from '../../forms/transfer-forms.service';
import { LocationsService, TransfersService } from '../../services';
import { DialogComponent } from '../../../../shared/components/dialog/dialog.component';

@Component({
  selector: 'app-transfer-create',
  templateUrl: './transfer-create.component.html'
})
export class PageTransferCreateComponent implements OnInit {

  loading: boolean;
  saving: boolean;

  itemLocations: ItemLocationModel[];

  formBasicInfo: FormGroupTyped<Partial<TransferModel>>;
  formItems: FormGroupTyped<Partial<TransferModel>>;

  formsChanged: boolean;
  formsChangedSub: Subscription;

  constructor(private layoutService: LayoutService, private router: Router, public dialog: MatDialog, private snackBar: MatSnackBar,
              private transferFormsService: TransferFormsService, private transfersService: TransfersService, private locationsService: LocationsService) { }

  ngOnInit() {
    this.loading = true;
    this.layoutService.setPageDetails({
      pageTitle: 'New Transfer'
    });
    this.formBasicInfo = this.transferFormsService.getBasicInfoForm();
    this.formItems = this.transferFormsService.getItemsForm();

    this.formsChangedSub = merge(
      this.formBasicInfo.valueChanges,
      this.formItems.valueChanges
    ).subscribe(() => {
      this.formsChanged = true;
    });

    this.fetchFormsRequiredData().then(() => {
      this.loading = false;
    });
  }

  fetchFormsRequiredData() {
    return forkJoin([
      this.locationsService.getLocations().pipe(tap((itemLocations: ItemLocationModel[]) => this.itemLocations = itemLocations)),
    ]).toPromise().catch((res: any) => {
      const snackBarRef = this.snackBar.open(res.error?.message || 'There was an error', 'Retry', {panelClass: ['bg-accent-600', 'text-white']});
      snackBarRef.onAction().toPromise().then(() => this.fetchFormsRequiredData());
    });
  }

  cancelCreate(): void {
    if (this.formsChanged) {
      this.dialog.open(DialogComponent, {
        panelClass: 'dialog-size-auto',
        data: {
          content: '<span class="fs-18">Are you sure you want to cancel?</span>',
          panelClass: 'dialog-size-small',
          buttons: [
            {text: 'No', cssClass: 'bg-primary-100', role: 'cancel'},
            {text: 'Yes', color: 'accent', handler: () => {this.router.navigate(['inventory/transfers/list']); }}
          ]
        }
      });
    } else {
      this.router.navigate(['inventory/transfers/list']);
    }
  }

  handleSave() {
    if (this.formItems.invalid || this.formItems.disabled) {
      this.formItems.markAllAsTouched();
      return;
    }
    this.saving = true;
    const transfer = new TransferModel()
      .hydrate(this.formBasicInfo.value)
      .hydrate(this.formItems.value);

    this.transfersService.create(transfer).toPromise().then((newTransfer: TransferModel) => {
      setTimeout(() => {
        this.router.navigate([`inventory/transfers/details/${newTransfer._id}`], {}).then(() => {
          this.saving = false;
        });
      });
    }).catch((res: any) => {
      this.saving = false;
      this.snackBar.open(res.error?.message ||  'There was an error', null, {duration: 3000, panelClass: ['bg-accent-600', 'text-white']});
    });
  }

}
