import { Component, Input, OnInit } from '@angular/core';

import { OrderModel } from '../../models';
import { Country } from '../../../../shared/interfaces';

@Component({
  selector: 'app-order-bill-to-form',
  templateUrl: './order-bill-to-form.component.html',
})
export class OrderBillToFormComponent implements OnInit {

  @Input() formGroup: FormGroupTyped<Partial<OrderModel>>;
  @Input() countries: Country[];

  constructor() { }

  ngOnInit(): void { }
}
