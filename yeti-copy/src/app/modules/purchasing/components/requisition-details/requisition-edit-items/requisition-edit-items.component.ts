import { Component, OnInit, Inject } from '@angular/core';
import { MatSnackBar } from '@angular/material/snack-bar';
import { UntypedFormArray } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { tap } from 'rxjs/operators';
import { forkJoin } from 'rxjs';

import { RequisitionModel } from '../../../models/requisition.model';
import { ItemLocationModel, ItemPriceModel } from '../../../../inventory/models';
import { RequisitionFormsService } from '../../../forms/requisition-forms.service';
import { ItemsService } from '../../../../inventory/services';
import { RequisitionsService } from '../../../services/requisitions.service';

interface ModalData {
  requisition: RequisitionModel;
}

@Component({
  selector: 'app-requisition-edit-items',
  templateUrl: './requisition-edit-items.component.html',
  styleUrls: ['./requisition-edit-items.component.scss']
})
export class RequisitionEditItemsComponent implements OnInit {

  formItems: FormGroupTyped<Partial<RequisitionModel>>;

  requisition: RequisitionModel;
  itemLocations: ItemLocationModel[];
  priceLists: ItemPriceModel[];

  loading: boolean;
  errorMessage: string;

  constructor(public dialogRef: MatDialogRef<RequisitionEditItemsComponent>, @Inject(MAT_DIALOG_DATA) public modalData: ModalData, private snackBar: MatSnackBar,
              private requisitionFormsService: RequisitionFormsService, private itemsService: ItemsService, private requisitionService: RequisitionsService) { }

  ngOnInit() {
    this.loading = true;

    this.formItems = this.requisitionFormsService.getItemsForm();

    this.requisitionService.getRequisition(this.modalData.requisition._id, {lock: 'true'}).toPromise().then((requisition) => {
      this.requisition = requisition;
      this.fetchFormsRequiredData();
    }).catch((res) => {
      this.dialogRef.close();
      this.snackBar.open(res.error.message || 'There was an error', null, {duration: 3000, panelClass: ['bg-accent-600', 'text-white']});
    });
  }

  fetchFormsRequiredData() {
    forkJoin([
      this.itemsService.getItemsLocations().pipe(tap((itemLocations: ItemLocationModel[]) => this.itemLocations = itemLocations)),
      this.itemsService.getItemPriceList().pipe(tap((priceLists: ItemPriceModel[]) => this.priceLists = priceLists))
    ]).toPromise().then(() => {
      this.requisition.items.forEach(() => (this.formItems.get('items') as UntypedFormArray).push(this.requisitionFormsService.getReqItemForm()));
      this.formItems.patchValue(this.requisition);
      this.formItems.markAllAsTouched();
    }).catch((res) => {
      this.dialogRef.close();
      this.snackBar.open(res.error.message || 'There was an error', null, { duration: 3000, panelClass: ['bg-accent-600', 'text-white'] });
    }).finally(() => this.loading = false);
  }

  save() {
    this.formItems.markAllAsTouched();
    if (this.formItems.invalid) { return; }

    this.loading = true;

    this.requisitionService.update(this.requisition).toPromise().then((newRequisition) => {
      this.dialogRef.close(newRequisition);
      this.snackBar.open('Requisition items were updated successfully', null, {duration: 3000, panelClass: ['bg-success', 'text-white'] });
    }).catch((res) => {
      this.errorMessage = res.error?.message || 'Requisition items could not be updated. Try again later.';
    }).finally(() => this.loading = false);
  }

  cancel(): void {
    this.requisitionService.getRequisition(this.requisition._id, { lock: 'false' }).toPromise();
    this.dialogRef.close();
  }
}
