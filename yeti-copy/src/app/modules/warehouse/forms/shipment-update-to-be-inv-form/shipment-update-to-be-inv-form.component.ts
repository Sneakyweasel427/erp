import { Component, Input, OnInit } from '@angular/core';
import { UntypedFormArray, Validators } from '@angular/forms';

import { ShipmentModel } from '../../models/shipment.model';
import { CustomerModel, ShipmentMethodModel } from '../../../customers/models';
import { Country } from '../../../../shared/interfaces';
import { LabelValue } from 'src/app/modules/sales/models/order.model';

@Component({
  selector: 'app-shipment-update-to-be-inv-form',
  templateUrl: './shipment-update-to-be-inv-form.component.html'
})
export class ShipmentUpdateToBeInvFormComponent implements OnInit {

  @Input() formGroup: FormGroupTyped<Partial<ShipmentModel>>;
  @Input() customer: CustomerModel;
  @Input() shipMethods: ShipmentMethodModel[];
  @Input() countries: Country[];
  @Input() itemClassOptions: LabelValue[];
  @Input() nmfcOptions: LabelValue[];

  showParcelForm: boolean;
  showBolForm: boolean;

  customerAccountExists: boolean;

  constructor() { }

  ngOnInit() {
    this.formGroup.get('bol.itemclass').addValidators(Validators.required);
    this.formGroup.get('bol.nmfc').addValidators(Validators.required);
    this.formGroup.get('bol.pallets').addValidators(Validators.required);
    this.formGroup.get('bol.weight').addValidators(Validators.required);
    this.formGroup.get('bol.ponumber').addValidators(Validators.required);

    // update form based on customerlabels value
    this.formGroup.get('customerlabels').valueChanges.subscribe(this.onCustomerLabelsChange.bind(this));
    // update form based on bol.bolrequired value
    this.formGroup.get('bol.bolrequired').valueChanges.subscribe(this.onBolRequiredChange.bind(this));
    // update form based on freightBillingAcct value
    this.formGroup.get('freightBilling.freightBillingAcct').valueChanges.subscribe(this.onFreightBillingAcctChange.bind(this));
    // update form based on shipvia value
    this.formGroup.get('shipvia').valueChanges.subscribe(this.onShipViaChange.bind(this));

    // set default values
    this.formGroup.get('bol.bolrequired').setValue(false);
  }

  private onCustomerLabelsChange(value: boolean) {
    let formArray = 'shipunits';
    if (this.formGroup.get('pallets').enabled) { formArray = 'pallets'; }

    (this.formGroup.get(formArray) as UntypedFormArray).controls.forEach((group) => {
      if (value) {  group.get('sscc').addValidators(Validators.required);
      } else { group.get('sscc').removeValidators(Validators.required); }
      group.get('sscc').setValue('');
    });
  }

  private onBolRequiredChange(value: boolean) {
    this.showBolForm = value;

    if (value) {
      this.formGroup.get('bol.quote').addValidators(Validators.required);
      this.formGroup.get('bol.qprice').addValidators(Validators.required);
      this.formGroup.get('bol.bolnumber').removeValidators(Validators.required);
      this.formGroup.get('bol.bolnumber').setValue('');

      this.formGroup.get('bol.freightterms').enable();
      this.formGroup.get('bol.info').enable();
      this.formGroup.get('bol.itemclass').enable();
      this.formGroup.get('bol.nmfc').enable();
      this.formGroup.get('bol.pallets').enable();
      this.formGroup.get('bol.weight').enable();
      this.formGroup.get('bol.ponumber').enable();
      this.formGroup.get('bol.feeterms').enable();
    } else {
      this.formGroup.get('bol.billto').setValue('');
      this.formGroup.get('bol.bolnumber').addValidators(Validators.required);
      this.formGroup.get('bol.quote').removeValidators(Validators.required);
      this.formGroup.get('bol.qprice').removeValidators(Validators.required);

      this.formGroup.get('bol.freightterms').disable();
      this.formGroup.get('bol.info').disable();
      this.formGroup.get('bol.itemclass').disable();
      this.formGroup.get('bol.nmfc').disable();
      this.formGroup.get('bol.pallets').disable();
      this.formGroup.get('bol.weight').disable();
      this.formGroup.get('bol.ponumber').disable();
      this.formGroup.get('bol.feeterms').disable();
    }

    this.formGroup.get('bol.billto').updateValueAndValidity();
    this.formGroup.get('bol.bolnumber').updateValueAndValidity();
    this.formGroup.get('bol.freightterms').updateValueAndValidity();
    this.formGroup.get('bol.info').updateValueAndValidity();
    this.formGroup.get('bol.itemclass').updateValueAndValidity();
    this.formGroup.get('bol.nmfc').updateValueAndValidity();
    this.formGroup.get('bol.pallets').updateValueAndValidity();
    this.formGroup.get('bol.weight').updateValueAndValidity();
    this.formGroup.get('bol.ponumber').updateValueAndValidity();
    this.formGroup.get('bol.quote').updateValueAndValidity();
    this.formGroup.get('bol.qprice').updateValueAndValidity();
    this.formGroup.get('bol.feeterms').updateValueAndValidity();

    this.formGroup.get('bol').markAsUntouched();
    this.formGroup.get('customerlabels').setValue(false);
  }

  private onShipViaChange(value: string) {
    const shipvia = this.shipMethods.find((x) => x._id === value);
    this.customerAccountExists = !!this.customer.options?.shipservices?.find((s) => s.service === shipvia._id);
    this.showParcelForm = shipvia.type === 'PARCEL';
    
    if (shipvia.description) {
      this.formGroup.get('shipviadesc').setValue(shipvia.description);
    } else {
      this.formGroup.get('shipviadesc').setValue('');
    }

    if (this.showParcelForm) {
      this.formGroup.get('freightBilling.freightBillingAcct').addValidators(Validators.required);
    } else {
      this.formGroup.get('freightBilling.freightBillingAcct').removeValidators(Validators.required);
    }
  }

  private onFreightBillingAcctChange(value) {
    if (value === 'MANUAL') {
      this.formGroup.get('freightBilling.freightBillingAcctNo').addValidators(Validators.required);
      this.formGroup.get('freightBilling.freightBillingCountry').addValidators(Validators.required);
      this.formGroup.get('freightBilling.freightBillingZip').addValidators(Validators.required);
    } else {
      this.formGroup.get('freightBilling.freightBillingAcctNo').removeValidators(Validators.required);
      this.formGroup.get('freightBilling.freightBillingCountry').removeValidators(Validators.required);
      this.formGroup.get('freightBilling.freightBillingZip').removeValidators(Validators.required);
    }

    this.formGroup.get('freightBilling.freightBillingAcctNo').updateValueAndValidity();
    this.formGroup.get('freightBilling.freightBillingCountry').updateValueAndValidity();
    this.formGroup.get('freightBilling.freightBillingZip').updateValueAndValidity();
  }

  _filterShipMethods(shipMethod: ShipmentMethodModel) {
    if (this.formGroup.get('pallets').enabled) { return shipMethod.type !== 'PARCEL' }
    return true;
  }

}
