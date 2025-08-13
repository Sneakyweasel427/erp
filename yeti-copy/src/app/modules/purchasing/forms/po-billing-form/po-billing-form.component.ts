import { Component, OnInit, Input } from '@angular/core';

import { Country } from 'src/app/shared/interfaces';
import { PurchaseOrderModel } from '../../models/purchase-order.model';
import { ItemLocationModel } from 'src/app/modules/inventory/models';

@Component({
  selector: 'app-po-billing-form',
  templateUrl: './po-billing-form.component.html',
  styleUrls: ['./po-billing-form.component.scss']
})
export class POBillingFormComponent implements OnInit {

  @Input() formGroup: FormGroupTyped<Partial<PurchaseOrderModel>>;
  @Input() countries: Country[];
  @Input() locations: ItemLocationModel[];

  constructor() { }

  ngOnInit(): void { }

  selectLocation(event) {
    const location = this.locations.find(loc => loc._id === event.value);

    this.formGroup.get('billto').patchValue(location.location);
    this.formGroup.get('billcontact').patchValue(location.contact);
  }

}
