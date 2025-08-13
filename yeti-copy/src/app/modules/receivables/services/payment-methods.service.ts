import { Injectable } from '@angular/core';
import {ApiService} from '../../../core/services';
import {Cacheable} from 'ts-cacheable';
import {PaymentMethodModel} from '../models';
import {map} from 'rxjs/operators';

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
