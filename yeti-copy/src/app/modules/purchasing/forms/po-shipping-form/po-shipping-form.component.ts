import { Component, OnInit, Input } from '@angular/core';

import { Country } from 'src/app/shared/interfaces';
import { PurchaseOrderModel } from '../../models/purchase-order.model';
import { ItemLocationModel } from 'src/app/modules/inventory/models';

@Component({
  selector: 'app-po-shipping-form',
  templateUrl: './po-shipping-form.component.html',
  styleUrls: ['./po-shipping-form.component.scss']
})
export class POShippingFormComponent implements OnInit {

  @Input() formGroup: FormGroupTyped<Partial<PurchaseOrderModel>>;
  @Input() countries: Country[];
  @Input() locations: ItemLocationModel[];

  constructor() { }

  ngOnInit(): void { }

  selectLocation(event) {
    const location = this.locations.find(loc => loc._id === event.value);

    this.formGroup.get('shipto').patchValue(location.location);
    this.formGroup.get('shipcontact').patchValue(location.contact);
  }

}
