import { Component, Inject, OnInit } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { UntypedFormArray } from '@angular/forms';
import { forkJoin, lastValueFrom, of } from 'rxjs';
import { tap } from 'rxjs/operators';

import { ShipmentModel } from '../../../../models/shipment.model';
import { WarehouseFormsService } from '../../../../forms/warehouse-forms.service';
import { ShipmentsService } from '../../../../services/shipments.service';
import { CustomerModel, ShipmentMethodModel } from '../../../../../customers/models';
import { CustomersService, ShipmentMethodsService } from '../../../../../customers/services';
import { Country } from '../../../../../../shared/interfaces';
import { CountriesService } from '../../../../../../shared/services';
import { LabelValue } from 'src/app/modules/address-book/components/address-book/address-book.component';
import { ShippingService } from 'src/app/modules/warehouse/services/shipping.service';
import { SettingsModel } from 'src/app/modules/settings/models';

interface ModalData {
  shipment: ShipmentModel | string;
  customer: CustomerModel | string;
}

declare type TYPE_CURRENT_STEP = 'packing' | 'shipmentDetails';

@Component({
  selector: 'app-shipment-update-to-inv',
  templateUrl: './shipment-update-to-inv.component.html'
})
export class ShipmentUpdateToInvComponent implements OnInit {

  loading: boolean;
  errorMessage: string;

  shipment: ShipmentModel;
  shipMethods: ShipmentMethodModel[];
  countries: Country[];
  customer: CustomerModel;

  nmfcOptions: LabelValue[];
  itemClassOptions: LabelValue[];

  form: FormGroup;

  readonly STEP_PACKING: TYPE_CURRENT_STEP = 'packing';
  readonly STEP_SHIPMENT_DETAILS: TYPE_CURRENT_STEP = 'shipmentDetails';

  currentStep: TYPE_CURRENT_STEP = this.STEP_PACKING;

  constructor(private dialogRef: MatDialogRef<ShipmentUpdateToInvComponent>, @Inject(MAT_DIALOG_DATA) public modalData: ModalData,
              private warehouseFormsService: WarehouseFormsService, private shipmentsService: ShipmentsService, private snackBar: MatSnackBar,
              private shipMethodsService: ShipmentMethodsService, private countriesService: CountriesService, private customersService: CustomersService, private shippingService: ShippingService) { }

  ngOnInit() {
    this.loading = true;

    this.form = this.warehouseFormsService.getShipmentDetailsForm();

    const shipmentId = this.modalData.shipment instanceof ShipmentModel ? this.modalData.shipment._id : this.modalData.shipment;
    const customerId = this.modalData.customer instanceof CustomerModel ? this.modalData.customer._id : this.modalData.customer;

    lastValueFrom(forkJoin([
      this.shipmentsService.getShipment(shipmentId, {lock: 'true'}).pipe(tap((shipment: ShipmentModel) => this.shipment = shipment)),
      this.customersService.getCustomer(customerId).pipe(tap((customer) => this.customer = customer)),
      this.shipMethodsService.getShipmentMethods().pipe(tap((shipMethods) => { this.shipMethods = shipMethods.filter((m) => m.placeholder === false); })),
      this.shippingService.getShippingSettings().pipe(tap((shippingSettings) => {
        this.itemClassOptions = shippingSettings.itemClassOptions;
        this.nmfcOptions = shippingSettings.nmfcOptions;
      })),
      of(this.countriesService.getCountries()).pipe(tap((countries) => this.countries = countries))
    ])).then(() => {
      this.prepareForm();
      this.showPackingForm();
    }).catch((res: any) => {
      const errorMessage = res.error?.message ? res.error?.message : 'There was an error';
      this.dialogRef.close();
      this.snackBar.open(errorMessage, null, {duration: 3000, panelClass: ['bg-accent-600', 'text-white']});
    }).finally(() => {
      this.loading = false;
    });
  }

  private prepareForm() {
    this.shipment.shipunits.forEach((shipUnit) => {
      const shipUnitForm = this.warehouseFormsService.getShipUnitForm();
      shipUnit.items.forEach(item => {
        const shipUnitItemForm = this.warehouseFormsService.getShipUnitItemForm();
        (shipUnitForm.get('items') as UntypedFormArray).push(shipUnitItemForm);
      });

      (this.form.get('shipunits') as UntypedFormArray).push(shipUnitForm);
    });

    this.form.patchValue(this.shipment);

    // extra values
    this.form.get('bol.ponumber').setValue(this.shipment.ponumber);
    this.form.get('bol.freightterms').setValue('Prepaid');
  }

  cancel(): void {
    this.shipmentsService.getShipment(this.shipment._id, {lock: 'false'}).toPromise();
    this.dialogRef.close();
  }

  save() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.loading = true;

    const payload = this.preparePayload();
    this.shipmentsService.invoice(this.shipment._id, payload).toPromise().then((updatedShipment: ShipmentModel) => {
      this.dialogRef.close(updatedShipment);
      this.snackBar.open('Shipment was successfully updated', null, {duration: 3000, panelClass: ['bg-success', 'text-white']});
    }).catch((res: any) => {
      this.errorMessage = res.error?.message ? res.error?.message : 'Shipment could not be updated. Try again later.';
    }).finally(() => this.loading = false);
  }

  private preparePayload() {
    let shipservices;
    if (this.form.get('freightBilling.freightBillingAcct')) {
      if (this.form.get('freightBilling.freightBillingAcct').value === 'MANUAL') {
        shipservices = {
          account: {
            accoutno: this.form.get('freightBilling.freightBillingAcctNo').value,
            country: this.form.get('freightBilling.freightBillingCountry').value,
            zipcode: this.form.get('freightBilling.freightBillingZip').value
          },
          billing: this.form.get('freightBilling.freightBillingAcct').value,
          labeltype: '',
          reference1: this.form.get('freightBilling.freightBillingRef1').value,
          reference2: this.form.get('freightBilling.freightBillingRef1').value,
          servicelevel: ''
        };
      } else {
        shipservices = {
          billing: this.form.get('freightBilling.freightBillingAcct').value,
          labeltype: '',
          servicelevel: ''
        };
      }
    } else {
      shipservices = {
        billing: 'DEFAULT',
        labeltype: '',
        servicelevel: ''
      };
    }

    return {
      bol: this.form.value.bol,
      customerlabels: this.form.value.customerlabels,
      shipservices,
      shipunits: this.form.value.shipunits,
      pallets: this.form.value.pallets,
      shipvia: this.form.value.shipvia,
      shipviadesc: this.form.value.shipviadesc
    };
  }

  showShipDetailsForm() {
    if (this.form.get('shipunits').enabled && this.form.get('shipunits').invalid) { this.form.get('shipunits').markAllAsTouched(); return; }
    if (this.form.get('pallets').enabled && this.form.get('pallets').invalid) { this.form.get('pallets').markAllAsTouched(); return; }

    this.form.get('bol.pallets').setValue(this.form.getRawValue().pallets.length);
    this.form.get('bol.weight').setValue((() => {
      if (this.form.getRawValue().pallets.length > 0) { return this.form.getRawValue().pallets.map(p => p.weight).reduce((total, w) => total + w); }
      else { return this.form.getRawValue().shipunits.map(p => p.weight).reduce((total, w) => total + w); }
    })());

    this.currentStep = 'shipmentDetails';
  }

  showPackingForm() {
    this.form.get('customerlabels').setValue(false);

    this.currentStep = 'packing';
  }
}
