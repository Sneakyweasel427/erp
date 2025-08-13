import { Injectable } from '@angular/core';
import { Cacheable } from 'ts-cacheable';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

import { PaymentMethodModel } from '../models/payment-method.model';
import { ApiService } from '../../../core/services';

@Injectable({
  providedIn: 'root'
})
export class PaymentMethodsService {

  constructor(private api: ApiService) {}

  @Cacheable()
  getPaymentMethods(): Observable<PaymentMethodModel[]> {
    return this.api.get('payment-methods').pipe(map((value) => value.data.map(paymentMethod => new PaymentMethodModel().hydrate(paymentMethod))));
  }
}
