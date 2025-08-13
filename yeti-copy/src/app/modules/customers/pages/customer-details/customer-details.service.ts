import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

import { CustomerModel } from '../../models';

@Injectable({
  providedIn: 'root'
})
export class CustomerDetailsService {

  customerDetails: BehaviorSubject<CustomerModel | null > = new BehaviorSubject(null);

  customerNotFound:  BehaviorSubject< boolean > = new BehaviorSubject(false);

  constructor() { }
}

