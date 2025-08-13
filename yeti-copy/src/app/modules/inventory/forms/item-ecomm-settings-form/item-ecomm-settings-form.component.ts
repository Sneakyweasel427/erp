import { Component, Input, OnInit } from '@angular/core';

import { ItemModel } from '../../models';

@Component({
  selector: 'app-item-ecomm-settings-form',
  templateUrl: './item-ecomm-settings-form.component.html'
})
export class ItemEcommSettingsFormComponent implements OnInit {

  @Input() formGroup: FormGroupTyped<Partial<ItemModel>>;
  @Input() ecommIds: string[];

  constructor() { }

  ngOnInit(): void {
  }

}
