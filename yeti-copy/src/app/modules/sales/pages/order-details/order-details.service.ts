import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

import { OrderModel } from '../../models';

@Injectable({
  providedIn: 'root'
})
export class OrderDetailsService {

  orderDetails: BehaviorSubject<OrderModel | null> = new BehaviorSubject(null);

  constructor() { }
}
