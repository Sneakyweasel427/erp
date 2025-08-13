import { Component, Inject, OnInit } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { Validators } from '@angular/forms';
import { forkJoin } from 'rxjs';
import { tap } from 'rxjs/operators';

import { ShipmentModel } from '../../../../models/shipment.model';
import { WarehouseFormsService } from '../../../../forms/warehouse-forms.service';
import { ShipmentsService } from '../../../../services/shipments.service';

interface ModalData {
  shipment: ShipmentModel | string;
}

@Component({
  selector: 'app-shipment-update-to-shipped',
  templateUrl: './shipment-update-to-shipped.component.html'
})
export class ShipmentUpdateToShippedComponent implements OnInit {

  loading: boolean;
  errorMessage: string;

  shipment: ShipmentModel;

  formShip: FormGroupTyped<Partial<ShipmentModel>>;

  constructor(private dialogRef: MatDialogRef<ShipmentUpdateToShippedComponent>, @Inject(MAT_DIALOG_DATA) public modalData: ModalData,
              private warehouseFormsService: WarehouseFormsService, private shipmentsService: ShipmentsService, private snackBar: MatSnackBar) { }

  ngOnInit() {
    this.loading = true;
    this.formShip = this.warehouseFormsService.getShippedForm();
    this.formShip.get('shipvia').addValidators(Validators.required);
    this.formShip.get('shipviadesc').addValidators(Validators.required);
    this.formShip.get('shiptrack').addValidators(Validators.required);

    this.formShip.controls['shipvia'].disable();
    this.formShip.controls['shipviadesc'].disable();

    const shipmentId = this.modalData.shipment instanceof ShipmentModel ? this.modalData.shipment._id : this.modalData.shipment;

    forkJoin([
      this.shipmentsService.getShipment(shipmentId, {lock: 'true'}).pipe(tap((shipment: ShipmentModel) => this.shipment = shipment))
    ]).toPromise().then(() => {
        this.formShip.patchValue(this.shipment);
      }).catch((res: any) => {
      const errorMessage = res.error?.message ? res.error?.message : 'There was an error';
      this.dialogRef.close();
      this.snackBar.open(errorMessage, null, {duration: 3000, panelClass: ['bg-accent-600', 'text-white']});
    }).finally(() => {
      this.loading = false;
    });
  }

  cancel(): void {
    this.shipmentsService.getShipment(this.shipment._id, {lock: 'false'}).toPromise();
    this.dialogRef.close();
  }

  markAsShipped() {
    if (this.formShip.invalid) {
      this.formShip.markAllAsTouched();
      return;
    }

    this.loading = true;
    this.shipment.hydrate(this.formShip.value);
    this.shipmentsService.ship(this.shipment).toPromise().then((updatedShipment: ShipmentModel) => {
      this.dialogRef.close(updatedShipment);
      this.snackBar.open('Shipment was successfully updated', null, {duration: 3000, panelClass: ['bg-success', 'text-white']});
    }).catch((res: any) => {
      this.errorMessage = res.error?.message ? res.error?.message : 'Shipment could not be updated. Try again later.';
    }).finally(() => this.loading = false);
  }

}
