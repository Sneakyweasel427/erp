import { Component, Input, OnInit } from '@angular/core';

import { ShipmentModel } from '../../models/shipment.model';

interface SettingsOptions {
  label: string;
  value: string;
}

@Component({
  selector: 'app-warehouse-shipping-shipment-edit-bol-form',
  templateUrl: './shipment-edit-bol-form.component.html'
})
export class ShipmentEditBolFormComponent implements OnInit {

  @Input() formGroup: FormGroupTyped<Partial<ShipmentModel>>;
  @Input() itemClassOptions: SettingsOptions[];
  @Input() nmfcOptions: SettingsOptions[];

  constructor() { }

  ngOnInit(): void {
  }

}
