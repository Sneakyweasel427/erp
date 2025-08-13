import { Component, Input, OnInit } from '@angular/core';

import { CommissionPlanModel } from 'src/app/modules/sales/models/commission-plan.model';
import { SalesRepModel } from '../../models/sales-rep.model';

@Component({
  selector: 'app-sales-rep-settings-form',
  templateUrl: './sales-rep-settings-form.component.html'
})
export class SalesRepSettingsFormComponent implements OnInit {

  @Input() formGroup: FormGroupTyped<Partial<SalesRepModel>>;
  @Input() salesReps: SalesRepModel[];
  @Input() commissionPlans: CommissionPlanModel[];

  constructor() { }

  ngOnInit() { }
}
