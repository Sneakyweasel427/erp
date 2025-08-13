import { Component, OnInit, Inject } from '@angular/core';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { tap } from 'rxjs/operators';
import { forkJoin } from 'rxjs';

import { RequisitionModel } from '../../../models/requisition.model';
import { RequisitionsService } from '../../../services/requisitions.service';
import { ItemLocationModel } from '../../../../inventory/models';
import { ItemsService } from '../../../../inventory/services';
import { RequisitionFormsService } from '../../../forms/requisition-forms.service';

interface ModalData {
  requisition: RequisitionModel | string;
}

@Component({
  selector: 'app-requisition-edit-basic-info',
  templateUrl: './requisition-edit-basic-info.component.html'
})
export class RequisitionEditBasicInfoComponent implements OnInit {

  loading: boolean;
  errorMessage: string;

  requisition: RequisitionModel;
  itemLocations: ItemLocationModel[];

  formBasicInfo: FormGroupTyped<Partial<RequisitionModel>>;

  constructor(private dialogRef: MatDialogRef<RequisitionEditBasicInfoComponent>, @Inject(MAT_DIALOG_DATA) private modalData: ModalData,
              private requisitionService: RequisitionsService, private snackBar: MatSnackBar, private itemsService: ItemsService,
              private formsService: RequisitionFormsService) { }

  ngOnInit() {
    const requisitionId = this.modalData.requisition instanceof RequisitionModel ? this.modalData.requisition._id : this.modalData.requisition;

    this.loading = true;
    forkJoin([
      this.requisitionService.getRequisition(requisitionId, { lock: 'true' }).pipe(tap((requisition) => this.requisition = requisition)),
      this.itemsService.getItemsLocations().pipe(tap((itemLocations: ItemLocationModel[]) => this.itemLocations = itemLocations))])
      .toPromise().then(() => {
      this.loading = false;
      this.formBasicInfo = this.formsService.getBasicInfoForm();
      this.formBasicInfo.patchValue(this.requisition);
    });
  }

  save() {
    if (this.formBasicInfo.invalid) { return; }

    this.loading = true;
    this.requisition.hydrate(this.formBasicInfo.value);

    this.requisitionService.update(this.requisition).toPromise().then(() => {
      this.dialogRef.close(this.requisition);
      this.snackBar.open('Requisition was updated successfully', null, { duration: 3000, panelClass: ['bg-success', 'text-white'] });
    }).catch((res) => {
      this.errorMessage = res.error?.message || 'Requisition could not be updated. Try again later.';
    }).finally(() => this.loading = false);
  }

  cancel(): void {
    this.requisitionService.getRequisition(this.requisition._id, { lock: 'false' }).toPromise();
    this.dialogRef.close();
  }
}
