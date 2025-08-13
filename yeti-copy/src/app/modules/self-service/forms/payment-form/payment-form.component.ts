import { Component, Input, OnInit } from '@angular/core';

import { SelfServiceModel } from '../../models/self-service.model';

@Component({
  selector: 'app-selfservice-payment-form',
  templateUrl: './payment-form.component.html'
})
export class PaymentFormComponent implements OnInit {

  @Input() formGroup: FormGroup;
  @Input() selfService: SelfServiceModel;

  constructor() { }

  ngOnInit() { }
}
