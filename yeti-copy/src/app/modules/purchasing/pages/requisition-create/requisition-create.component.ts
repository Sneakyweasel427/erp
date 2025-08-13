import { Component, OnDestroy, OnInit } from '@angular/core';
import { merge, Subscription } from 'rxjs';
import { StepperSelectionEvent } from '@angular/cdk/stepper';
import { MatDialog } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { Router } from '@angular/router';
import { tap } from 'rxjs/operators';

import { RequisitionModel } from '../../models/requisition.model';
import { DialogComponent } from '../../../../shared/components/dialog/dialog.component';
import { ItemLocationModel } from '../../../inventory/models';
import { ItemsService } from '../../../inventory/services';
import { RequisitionFormsService } from '../../forms/requisition-forms.service';
import { LayoutService } from '../../../../layout/layout.service';
import { RequisitionsService } from '../../services/requisitions.service';

@Component({
  selector: 'app-requisition-create',
  templateUrl: './requisition-create.component.html'
})
export class PageRequisitionCreateComponent implements OnInit, OnDestroy {

  formBasicInfo: FormGroupTyped<Partial<RequisitionModel>>;
  formItems: FormGroupTyped<Partial<RequisitionModel>>;

  loading = true;
  saving: boolean;

  formsChanged: boolean;
  formsChangeSub: Subscription;

  requisition: RequisitionModel;
  itemLocations: ItemLocationModel[];

  constructor(public dialog: MatDialog, private snackBar: MatSnackBar, private  router: Router,
              private layoutService: LayoutService, private itemsService: ItemsService,
              private requisitionFormsService: RequisitionFormsService, private requisitionService: RequisitionsService) {}

  ngOnInit() {
    this.layoutService.setPageDetails({
      pageTitle: 'New Requisition'
    });
    this.requisition = new RequisitionModel().hydrate({
      items: [],
      discamt: 0,
      discper: 0
    });

    this.formBasicInfo = this.requisitionFormsService.getBasicInfoForm();
    this.formItems = this.requisitionFormsService.getItemsForm();
    this.patchForms(this.requisition);

    // Check for changes
    this.formsChangeSub = merge(
      this.formBasicInfo.valueChanges,
      this.formItems.valueChanges,
    ).subscribe(() => {
      this.formsChanged = true;
    });

    this.itemsService.getItemsLocations().pipe(tap((itemLocations: ItemLocationModel[]) => this.itemLocations = itemLocations)).toPromise().then(() => {
      this.loading = false;
    });
  }

  patchForms(requisition: RequisitionModel) {
    this.formBasicInfo.patchValue(requisition);
    this.formItems.patchValue(requisition);
  }

  ngOnDestroy() {
    this.formsChangeSub.unsubscribe();
  }

  cancelRequisitionCreate(): void {
    if (this.formsChanged) {
      this.dialog.open(DialogComponent, {
          panelClass: 'dialog-size-auto',
          data: {
            content: '<span class="fs-18">Are you sure you want to cancel?</span>',
            panelClass: 'dialog-size-small',
            buttons: [
              { text: 'No', cssClass: 'bg-primary-100', role: 'cancel' },
              { text: 'Yes', color: 'accent', handler: () => { this.router.navigate(['purchasing/requisitions/list']); } }
            ]
          }
        }
      );
    } else {
      this.router.navigate(['purchasing/requisitions/list']);
    }
  }

  onStepChanged(event: StepperSelectionEvent) {
    if (event.previouslySelectedStep.completed) {
      const hydratable = [this.formBasicInfo, this.formItems];
      if (hydratable.includes(event.previouslySelectedStep.stepControl as FormGroupTyped<Partial<RequisitionModel>>)) {
        this.requisition.hydrate(event.previouslySelectedStep.stepControl.value);
      }
    }
  }

  handleSave() {
    if (this.formItems.invalid) {
      this.formItems.markAllAsTouched();
      return;
    }

    this.saving = true;

    this.requisition.hydrate(this.formBasicInfo.value);
    this.requisition.hydrate(this.formItems.value);

    this.requisitionService.create(this.requisition).toPromise().then((newRequisition: RequisitionModel) => {
      setTimeout(() => {
        this.router.navigate(['purchasing', 'requisitions', newRequisition._id]);
      });
    }).catch((res) => {
      this.snackBar.open(res.error.message || 'There was an error', null, {duration: 3000, panelClass: ['bg-accent-600', 'text-white']});
    }).finally(() => {
      this.saving = false;
    });
  }
}
