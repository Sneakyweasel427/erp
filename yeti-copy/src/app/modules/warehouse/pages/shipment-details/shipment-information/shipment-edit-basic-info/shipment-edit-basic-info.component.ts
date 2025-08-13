import { Component, Inject, OnInit } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { tap } from 'rxjs/operators';
import { forkJoin, of } from 'rxjs';

import { ShipmentModel } from '../../../../models/shipment.model';
import { Country } from '../../../../../../shared/interfaces';
import { PaymentTermModel, ShipmentMethodModel } from '../../../../../customers/models';
import { CountriesService } from '../../../../../../shared/services';
import { PaymentTermsService, ShipmentMethodsService } from '../../../../../customers/services';
import { ShipmentsService } from '../../../../services/shipments.service';
import { WarehouseFormsService } from '../../../../forms/warehouse-forms.service';
import { ItemPriceModel } from '../../../../../inventory/models';
import { ItemsService } from '../../../../../inventory/services';

interface ModalData {
  shipment: ShipmentModel | string;
}

@Component({
  selector: 'app-shipment-edit-basic-info',
  templateUrl: './shipment-edit-basic-info.component.html'
})
export class ShipmentEditBasicInfoComponent implements OnInit {

  loading: boolean;
  errorMessage: string;
  shipment: ShipmentModel;

  countries: Country[];
  shipMethods: ShipmentMethodModel[];
  priceLists: ItemPriceModel[];
  paymentTerms: PaymentTermModel[];

  formBasicInfo: FormGroupTyped<Partial<ShipmentModel>>;

  constructor(private dialogRef: MatDialogRef<ShipmentEditBasicInfoComponent>, private warehouseFormsService: WarehouseFormsService, @Inject(MAT_DIALOG_DATA) private modalData: ModalData,
              private shipmentsService: ShipmentsService, private snackBar: MatSnackBar, private countriesService: CountriesService, private shipMethodsService: ShipmentMethodsService,
              private paymentTermsService: PaymentTermsService, private itemsService: ItemsService) { }

  ngOnInit() {
    this.loading = true;
    this.formBasicInfo = this.warehouseFormsService.getForm();

    const shipmentId = this.modalData.shipment instanceof ShipmentModel ? this.modalData.shipment._id : this.modalData.shipment;

    forkJoin([
      this.shipmentsService.getShipment(shipmentId, {lock: 'true'}).pipe(tap((shipment: ShipmentModel) => this.shipment = shipment)),
      this.shipMethodsService.getShipmentMethods().pipe(tap((shipments: ShipmentMethodModel[]) => this.shipMethods = shipments)),
      this.paymentTermsService.getPaymentTerms().pipe(tap((paymentTerms) => this.paymentTerms = paymentTerms)),
      this.itemsService.getItemPriceList().pipe(tap((priceLists) => this.priceLists = priceLists)),
      of(this.countriesService.getCountries()).pipe(tap((countries: Country[]) => this.countries = countries)),
    ]).toPromise().then(() => {
      this.formBasicInfo.patchValue(this.shipment);
    }).catch((res: any) => {
      const errorMessage = res.error?.message ? res.error.message : 'There was an error';
      this.dialogRef.close();
      this.snackBar.open(errorMessage, null, {duration: 3000, panelClass: ['bg-accent-600', 'text-white']});
    }).finally(() => {
      this.loading = false;
    });

  }

  save() {
    if (this.formBasicInfo.invalid) {
      this.formBasicInfo.markAllAsTouched();
      return;
    }
    this.loading = true;
    this.shipment.hydrate(this.formBasicInfo.value);
    this.shipmentsService.update(this.shipment).toPromise().then(() => {
      this.dialogRef.close(this.shipment);
      this.snackBar.open('Shipment was updated successfully', null, {duration: 3000, panelClass: ['bg-success', 'text-white']});
    }).catch((res: any) => {
      this.errorMessage = res.error?.message ? res.error?.message : 'Shipment could not be updated. Try again later.';
    }).finally(() => this.loading = false);
  }

  cancel(): void {
    this.shipmentsService.getShipment(this.shipment._id, {lock: 'false'}).toPromise();
    this.dialogRef.close();
  }

}
