import { Component, OnInit, Input } from '@angular/core';

import { PaymentTermModel } from 'src/app/modules/customers/models';
import { PurchaseOrderModel } from '../../models/purchase-order.model';

@Component({
  selector: 'app-po-settings-form',
  templateUrl: './po-settings-form.component.html',
  styleUrls: ['./po-settings-form.component.scss']
})
export class POSettingsFormComponent implements OnInit {

  @Input() formGroup: FormGroupTyped<Partial<PurchaseOrderModel>>;
  @Input() paymentTerms: PaymentTermModel[];
  @Input() tags: string[];

  constructor() { }

  ngOnInit(): void { }

}
