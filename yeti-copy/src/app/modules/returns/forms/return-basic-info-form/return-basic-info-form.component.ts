import { Component, Input, OnInit } from '@angular/core';

import { ReturnModel } from '../../models/return.model';
import { ItemLocationModel } from '../../../inventory/models';
import { SettingsModel } from '../../models/settings.model';


@Component({
  selector: 'app-return-basic-info-form',
  templateUrl: './return-basic-info-form.component.html'
})
export class ReturnBasicInfoFormComponent implements OnInit {

  @Input() formGroup: FormGroupTyped<Partial<ReturnModel>>;
  @Input() types: string[];
  @Input() freightCharges: SettingsModel['freightcharges'];
  @Input() locations: ItemLocationModel[];

  constructor() { }

  ngOnInit(): void {
  }
}
