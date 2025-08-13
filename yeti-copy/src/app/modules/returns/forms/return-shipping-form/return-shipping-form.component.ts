import { Component, Input, OnInit } from '@angular/core';

import { ShipmentMethodModel } from '../../../customers/models';
import { ReturnModel } from '../../models/return.model';

@Component({
  selector: 'app-return-shipping-form',
  templateUrl: './return-shipping-form.component.html'
})
export class ReturnShippingFormComponent implements OnInit {

  @Input() formGroup: FormGroupTyped<Partial<ReturnModel>>;
  @Input() shipMethods: ShipmentMethodModel[];

  constructor() { }

  ngOnInit(): void { }

  onShipViaChanged(value: string) {
    const shipvia = this.shipMethods.find((x) => x._id === value);
    if (shipvia?.description) {
      this.formGroup.get('shipping.shipviadesc').setValue(shipvia?.description);
    } else {
      this.formGroup.get('shipping.shipviadesc').setValue('');
    }
  }

}
