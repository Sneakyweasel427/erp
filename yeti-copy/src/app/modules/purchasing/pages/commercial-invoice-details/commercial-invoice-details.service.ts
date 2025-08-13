import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

import { CommercialInvoiceModel } from '../../models/commercial-invoice.model';

@Injectable({
  providedIn: 'root'
})
export class CommercialInvoiceDetailsService {

  commercialInvoiceDetails: BehaviorSubject<CommercialInvoiceModel | null > = new BehaviorSubject(null);

  constructor() { }
}

