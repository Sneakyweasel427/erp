import { Component, Input } from '@angular/core';

import { LineItemModel } from '../../models/purchase-order/line-item.model';

@Component({
  selector: 'app-po-lineitem-status-icon',
  templateUrl: './purchase-order-lineitem-status-icon.component.html'
})
export class POLineitemStatusIconComponent {

  @Input() lineitem: LineItemModel;

  constructor() { }

}
