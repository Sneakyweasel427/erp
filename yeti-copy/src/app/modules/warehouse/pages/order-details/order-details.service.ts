import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

import { OrderModel } from '../../../sales/models';

@Injectable({
  providedIn: 'root'
})
export class WarehouseOrderDetailsService {

  orderDetails: BehaviorSubject<OrderModel | null> = new BehaviorSubject(null);

  constructor() { }
}
