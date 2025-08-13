import { ChangeDetectorRef, Component, Inject, OnInit } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { forkJoin } from 'rxjs';
import { tap } from 'rxjs/operators';

import { ReturnModel } from '../../../../models/return.model';
import { ShipmentMethodModel } from '../../../../../customers/models';
import { ReturnFormsService } from '../../../../forms/return-forms.service';
import { CountriesService } from '../../../../../../shared/services';
import { ShipmentMethodsService } from '../../../../../customers/services';
import { ReturnsService } from '../../../../services/returns.service';


interface ModalData {
  rma: ReturnModel | string;
  freightCharges: string;
}

@Component({
  selector: 'app-return-approve',
  templateUrl: './return-approve.component.html',
  styleUrls: ['./return-approve.component.scss']
})
export class ReturnApproveComponent implements OnInit {

  loading: boolean;
  errorMessage: string;

  rma: ReturnModel;
  freightCharges: string;

  formShipping: FormGroupTyped<Partial<ReturnModel>>;
  shipMethods: ShipmentMethodModel[];

  constructor(private dialogRef: MatDialogRef<ReturnApproveComponent>, @Inject(MAT_DIALOG_DATA) public modalData: ModalData, private snackBar: MatSnackBar,
              private returnFormsService: ReturnFormsService, private countriesService: CountriesService, private shipmentMethodsService: ShipmentMethodsService,
              private returnsService: ReturnsService, private changeDetectorRef: ChangeDetectorRef) { }

  ngOnInit() {
    this.loading = true;
    this.freightCharges = this.modalData.freightCharges;

    this.formShipping = this.returnFormsService.getShippingForm();

    const rmaId = this.modalData.rma instanceof ReturnModel ? this.modalData.rma._id : this.modalData.rma;

    this.returnsService.getRma(rmaId, {lock: 'true'}).toPromise().then((rma: ReturnModel) => {
      this.rma = rma;
      this.fetchFormsRequiredData();
    }).catch((res: any) => {
      this.dialogRef.close();
      this.snackBar.open(res.error.message || 'There was an error', null, {duration: 3000, panelClass: ['bg-accent-600', 'text-white']});
    });
  }

  fetchFormsRequiredData() {
    forkJoin([
      this.shipmentMethodsService.getShipmentMethods().pipe(tap((shipments) => this.shipMethods = shipments)),
    ]).toPromise().then(() => {
      this.formShipping.patchValue(this.rma);
    }).catch((res: any) => {
      this.dialogRef.close();
      this.snackBar.open(res.error.message || 'There was an error', null, {duration: 3000, panelClass: ['bg-accent-600', 'text-white']});
    }).finally(() => {
      this.loading = false;
      this.changeDetectorRef.detectChanges();
    });
  }

  cancel(): void {
    this.returnsService.getRma(this.rma._id, {lock: 'false'}).toPromise();
    this.dialogRef.close();
  }

  approve() {
    if ( this.formShipping.invalid ) {
      this.formShipping.markAllAsTouched();
      return;
    }
    this.loading = true;
    this.rma.hydrate(this.formShipping.value);
    this.returnsService.approve(this.rma).toPromise().then((updatedRma: ReturnModel) => {
      this.dialogRef.close(updatedRma);
      this.snackBar.open('Return was successfully approved', null, {duration: 3000, panelClass: ['bg-success', 'text-white']});
    }).catch((res: any) => {
      this.errorMessage = res.error?.message ? res.error.message : 'Return could not be approved. Try again later.';
    }).finally(() => this.loading = false);
  }
}
