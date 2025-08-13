import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

import { InvoiceModel } from '../../models';

@Injectable({
  providedIn: 'root'
})

export class InvoiceDetailsService {

  invoiceDetails: BehaviorSubject<InvoiceModel | null> = new BehaviorSubject(null);

  constructor() { }

}