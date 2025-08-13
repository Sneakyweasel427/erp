import { Component, Input } from '@angular/core';

import { LineItemModel } from '../../models';

@Component({
  selector: 'app-order-lineitem-status-icon',
  templateUrl: './order-lineitem-status-icon.component.html'
})
export class OrderLineitemStatusIconComponent {

  @Input() lineitem: LineItemModel;

  constructor() { }

}
