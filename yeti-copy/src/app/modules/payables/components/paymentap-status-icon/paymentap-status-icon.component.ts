import { Component, Input, OnInit } from '@angular/core';
import { PaymentApModel } from '../../models/paymentap.model';
import { PaymentApService } from '../../services/paymentsap.service';

@Component({
  selector: 'app-paymentap-status-icon',
  templateUrl: './paymentap-status-icon.component.html'
})
export class PaymentApStatusIconComponent implements OnInit {

  @Input() payment: PaymentApModel;

  statuses: Observable<any>;

  constructor(private paymentsService: PaymentApService) { }

  ngOnInit(): void {
    this.statuses = this.paymentsService.getStatuses();
  }

}
