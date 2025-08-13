import { Component, Inject, OnInit } from '@angular/core';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';

import { ShipmentModel } from '../../../../models/shipment.model';
import { ShipmentsService } from '../../../../services/shipments.service';
import { WarehouseFormsService } from '../../../../forms/warehouse-forms.service';

interface SettingsOptions {
  label: string;
  value: string;
}

interface ModalData {
  shipment: ShipmentModel | string;
  itemClassOptions: SettingsOptions[];
  nmfcOptions: SettingsOptions[];
}

@Component({
  selector: 'app-shipment-edit-bol',
  templateUrl: './shipment-edit-bol.component.html'
})
export class ShipmentEditBolComponent implements OnInit {

  loading: boolean;
  errorMessage: string;
  shipment: ShipmentModel;
  itemClassOptions: SettingsOptions[];
  nmfcOptions: SettingsOptions[];
  formBol: FormGroupTyped<Partial<ShipmentModel>>;

  constructor(private snackBar: MatSnackBar, private dialogRef: MatDialogRef<ShipmentEditBolComponent>,
              @Inject(MAT_DIALOG_DATA) private modalData: ModalData, private shipmentsService: ShipmentsService,
              private warehouseFormsService: WarehouseFormsService) { }

  ngOnInit() {
    this.loading = true;
    this.formBol = this.warehouseFormsService.getBolForm();
    this.itemClassOptions = this.modalData.itemClassOptions;
    this.nmfcOptions = this.modalData.nmfcOptions;

    const shipmentId = this.modalData.shipment instanceof ShipmentModel ? this.modalData.shipment._id : this.modalData.shipment;
    this.shipmentsService.getShipment(shipmentId, {lock: 'true'}).toPromise().then((shipment: ShipmentModel) => {
      this.shipment = shipment;
      this.formBol.patchValue(this.shipment);
    }).catch((res: any) => {
      const errorMessage = res.error?.message ? res.error?.message : 'There was an error';
      this.dialogRef.close();
      this.snackBar.open(errorMessage, null, {duration: 3000, panelClass: ['bg-accent-600', 'text-white']});
    }).finally(() => this.loading = false);
  }

  save() {
    if (this.formBol.invalid) {
      this.formBol.markAllAsTouched();
      return;
    }
    this.loading = true;
    this.shipment.hydrate(this.formBol.value);
    this.shipmentsService.update(this.shipment).toPromise().then((updatedShipment: ShipmentModel) => {
      this.dialogRef.close(updatedShipment);
      this.snackBar.open('Shipment was successfully updated', null, {duration: 3000, panelClass: ['bg-success', 'text-white']});
    }).catch((res: any) => {
      this.errorMessage = res.error?.message ? res.error?.message : 'Shipment could not be updated. Try again later.';
    }).finally(() => this.loading = false);
  }

  cancel(): void {
    this.shipmentsService.getShipment(this.shipment._id, {lock: 'false'}).toPromise();
    this.dialogRef.close();
  }

}
