import { Component, Input, OnInit } from '@angular/core';

import { ItemModel } from '../../models';

@Component({
  selector: 'app-item-purchasing-form',
  templateUrl: './item-purchasing-form.component.html'
})
export class ItemPurchasingFormComponent implements OnInit {

  @Input() formGroup: FormGroupTyped<Partial<ItemModel>>;

  constructor() { }

  ngOnInit(): void {
  }

}
