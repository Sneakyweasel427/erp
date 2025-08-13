import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

import {CreditModel} from '../../models';

@Injectable({
  providedIn: 'root'
})

export class CreditsDetailsService {

  creditDetails: BehaviorSubject<CreditModel | null> = new BehaviorSubject(null);

  constructor() { }
}
