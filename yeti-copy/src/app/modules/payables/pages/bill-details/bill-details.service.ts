import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

import { BillModel } from '../../models/bill.model';


@Injectable({
  providedIn: 'root'
})
export class BillDetailsService {

  billDetails: BehaviorSubject<BillModel | null> = new BehaviorSubject(null);

  constructor() {}
}

