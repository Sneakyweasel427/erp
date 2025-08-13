import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

import { RequisitionModel } from '../../models/requisition.model';

@Injectable({
  providedIn: 'root'
})
export class RequisitionDetailsService {

  requisitionDetails: BehaviorSubject<RequisitionModel | null > = new BehaviorSubject(null);

  constructor() { }
}

