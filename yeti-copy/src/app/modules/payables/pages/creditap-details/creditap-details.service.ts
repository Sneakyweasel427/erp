import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

import { CreditApModel } from '../../models/creditsap.model';


@Injectable({
  providedIn: 'root'
})
export class CreditApDetailsService {

  creditDetails: BehaviorSubject<CreditApModel | null> = new BehaviorSubject(null);

  constructor() {}
}

