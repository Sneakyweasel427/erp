import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

import { AdjustmentModel } from '../../models';

@Injectable({
  providedIn: 'root'
})
export class AdjustmentDetailsService {

  adjustmentDetails: BehaviorSubject<AdjustmentModel | null> = new BehaviorSubject(null);

  constructor() { }
}
