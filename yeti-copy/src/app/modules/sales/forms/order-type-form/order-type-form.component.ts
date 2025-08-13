import { AfterViewInit, Component, DoCheck, Input, OnInit } from '@angular/core';

import { OrderModel } from '../../models';

@Component({
  selector: 'app-order-type-form',
  templateUrl: './order-type-form.component.html',
  styleUrls: ['./order-type-form.component.scss']
})
export class OrderTypeFormComponent implements OnInit {

  @Input() formGroup: FormGroupTyped<Partial<OrderModel>>;
  @Input() orderTypesList: string[];
  @Input() 
  set orderTerms(value) {
    if (value.terms === 'CC - R' && !value.cchattached.newCreditCard.length && !value.cchattached.existingCreditCardId.length) {
      this.disableOrder = true;
      this.onTypeSelected('orderHFC');
    } else {
      this.onTypeSelected('order');
      this.disableOrder = false;
    }
  };

  disableOrder: boolean;
  selected = 'order';

  constructor() {}

  ngOnInit(): void {}

  onTypeSelected(type) {
    this.selected = type;
    if (type === 'orderHFC') {
      this.formGroup.get('type').setValue('order');
      this.formGroup.get('orderHFC').setValue(true);
    } else {
      this.formGroup.get('type').setValue(type);
      this.formGroup.get('orderHFC').setValue(false);
    }
  }

}
