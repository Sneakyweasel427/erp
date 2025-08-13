import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

import { PaymentApModel } from '../../models/paymentap.model';



@Injectable({
  providedIn: 'root'
})
export class PaymentApDetailsService {

  paymentDetails: BehaviorSubject<PaymentApModel | null> = new BehaviorSubject(null);

  constructor() {}
}

