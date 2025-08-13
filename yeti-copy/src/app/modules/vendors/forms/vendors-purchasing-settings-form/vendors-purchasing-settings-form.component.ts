import { Component, Input, OnInit } from '@angular/core';

import { VendorModel } from '../../models';

@Component({
  selector: 'app-vendors-purchasing-settings-form',
  templateUrl: './vendors-purchasing-settings-form.component.html'
})
export class VendorsPurchasingSettingsFormComponent implements OnInit {

  @Input() formGroup: FormGroupTyped<Partial<VendorModel>>;

  constructor() { }

  ngOnInit() {}

}
