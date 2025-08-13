import { Component, Input, OnInit } from '@angular/core';

import { ItemPriceModel } from '../../models';
import { ItemPrice } from '../../models/item.model';

@Component({
  selector: 'app-item-pricing-form',
  templateUrl: './item-pricing-form.component.html'
})
export class ItemPricingFormComponent implements OnInit {

  @Input() formGroup: FormGroupTyped<ItemPrice>;
  @Input() priceLists: ItemPriceModel[];

  constructor() { }

  ngOnInit(): void {
  }

}
