import { Component, Input, OnInit } from '@angular/core';

import { CustomerGroupModel, CustomerModel, ShipmentOptionModel } from '../../models';
import { ShipmentMethodModel } from '../../models/shipment-method.model';
import { ItemLocationModel } from '../../../inventory/models/item-location.model';

@Component({
  selector: 'app-customer-options-form',
  templateUrl: './customer-options-form.component.html'
})
export class CustomerOptionsFormComponent implements OnInit {

  @Input() formGroup: FormGroupTyped<Partial<CustomerModel>>;
  @Input() customerGroups: CustomerGroupModel[];
  @Input() shipmentMethods: ShipmentMethodModel[];
  @Input() itemLocations: ItemLocationModel[];
  @Input() shipmentOptions: ShipmentOptionModel[];

  preferredCommunicationWays = ['email', 'paper', 'fax', 'none'];

  constructor() { }

  ngOnInit() {
    this.formGroup.get('options').get('shipvia').valueChanges
      .subscribe((shipmentMethodId: string) => {
        const shipmentMethod = this.shipmentMethods.find((item: ShipmentMethodModel) => item._id === shipmentMethodId);

        if (shipmentMethod) {
          this.formGroup.get('options').get('shipviadesc').setValue(shipmentMethod.description);
        }
      });
  }
}
