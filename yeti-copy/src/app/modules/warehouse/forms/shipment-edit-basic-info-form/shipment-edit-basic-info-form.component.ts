import { Component, Input, OnInit } from '@angular/core';

import { ShipmentModel } from '../../models/shipment.model';
import { Country } from '../../../../shared/interfaces';
import { PaymentTermModel, ShipmentMethodModel } from '../../../customers/models';
import { ItemPriceModel } from '../../../inventory/models';

@Component({
  selector: 'app-shipment-edit-basic-info-form',
  templateUrl: './shipment-edit-basic-info-form.component.html'
})
export class ShipmentEditBasicInfoFormComponent implements OnInit {

  @Input() formGroup: FormGroupTyped<Partial<ShipmentModel>>;
  @Input() countries: Country[];
  @Input() shipMethods: ShipmentMethodModel[];
  @Input() priceLists: ItemPriceModel[];
  @Input() paymentTerms: PaymentTermModel[];

  today: Date = new Date();

  constructor() { }

  ngOnInit(): void {
  }

  mapDatePickerValue(timestamp: number) {
    if (!timestamp) { return; }
    return new Date(timestamp * 1000);
  }

  onDateChanged(controlName: string, value) {
    this.formGroup.get(controlName).setValue(new Date(value).getTime() / 1000);
  }

  onShipViaChanged(value: string) {
    const shipvia = this.shipMethods.find((x) => x._id === value);
    if (shipvia?.description) {
      this.formGroup.get('shipviadesc').setValue(shipvia?.description);
    } else {
      this.formGroup.get('shipviadesc').setValue('');
    }
  }

}
