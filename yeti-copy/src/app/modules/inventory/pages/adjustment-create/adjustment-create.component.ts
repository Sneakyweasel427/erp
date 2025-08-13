import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { MatDialog } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { forkJoin, merge, Subscription } from 'rxjs';
import { tap } from 'rxjs/operators';

import { AdjustmentModel, ItemLocationModel } from '../../models';
import { LayoutService } from '../../../../layout/layout.service';
import { AdjustmentsService, LocationsService } from '../../services';
import { AdjustmentFormsService } from '../../forms/adjustment-forms.service';
import { DialogComponent } from '../../../../shared/components/dialog/dialog.component';

@Component({
  selector: 'app-adjustment-create',
  templateUrl: './adjustment-create.component.html'
})
export class PageAdjustmentCreateComponent implements OnInit {

  loading: boolean;
  saving: boolean;

  itemLocations: ItemLocationModel[];

  formBasicInfo: FormGroupTyped<Partial<AdjustmentModel>>;
  formItems: FormGroupTyped<Partial<AdjustmentModel>>;

  formsChanged: boolean;
  formsChangedSub: Subscription;

  constructor(private layoutService: LayoutService, private router: Router, public dialog: MatDialog, private snackBar: MatSnackBar,
              private adjustmentFormsService: AdjustmentFormsService, private adjustmentsService: AdjustmentsService, private locationsService: LocationsService) { }

  ngOnInit() {
    this.loading = true;
    this.layoutService.setPageDetails({
      pageTitle: 'New Adjustment'
    });
    this.formBasicInfo = this.adjustmentFormsService.getBasicInfoForm();
    this.formItems = this.adjustmentFormsService.getItemsForm();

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
            {text: 'Yes', color: 'accent', handler: () => {this.router.navigate(['inventory/adjustments/list']); }}
          ]
        }
      });
    } else {
      this.router.navigate(['inventory/adjustments/list']);
    }
  }

  handleSave() {
    if (this.formItems.invalid || this.formItems.disabled) {
      this.formItems.markAllAsTouched();
      return;
    }
    this.saving = true;
    const adjustment = new AdjustmentModel()
      .hydrate(this.formBasicInfo.value)
      .hydrate(this.formItems.value);

    this.adjustmentsService.create(adjustment).toPromise().then((newAdjustment: AdjustmentModel) => {
      setTimeout(() => {
        this.router.navigate([`inventory/adjustments/details/${newAdjustment._id}`], {}).then(() => {
          this.saving = false;
        });
      });
    }).catch((res: any) => {
      this.saving = false;
      this.snackBar.open(res.error?.message ||  'There was an error', null, {duration: 3000, panelClass: ['bg-accent-600', 'text-white']});
    });
  }

}
