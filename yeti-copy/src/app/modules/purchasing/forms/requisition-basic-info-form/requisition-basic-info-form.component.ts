import { Component, Input, OnInit } from '@angular/core';

import { RequisitionModel } from '../../models/requisition.model';
import { ItemLocationModel } from '../../../inventory/models';


@Component({
  selector: 'app-requisition-basic-info',
  templateUrl: './requisition-basic-info-form.component.html'
})
export class RequisitionBasicInfoFormComponent implements OnInit {

  @Input() formGroup: FormGroupTyped<Partial<RequisitionModel>>;
  @Input() itemsLocations: ItemLocationModel[];

  ngOnInit() {}
}
