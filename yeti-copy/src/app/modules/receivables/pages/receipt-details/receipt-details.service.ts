import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

import { ReceiptModel } from '../../models';

@Injectable({
  providedIn: 'root'
})

export class ReceiptDetailsService {

  receiptDetails: BehaviorSubject<ReceiptModel | null> = new BehaviorSubject(null);

  constructor() { }

}