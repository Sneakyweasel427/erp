import { Component, Input, OnInit } from '@angular/core';

import { ItemVendor } from '../../models/item.model';

@Component({
  selector: 'app-item-vendor-form',
  templateUrl: './item-vendor-form.component.html'
})
export class ItemVendorFormComponent implements OnInit {

  @Input() formGroup: FormGroupTyped<ItemVendor>;

  constructor() { }

  ngOnInit(): void {
  }

}
