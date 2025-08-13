import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

import { ReturnModel } from '../../models/return.model';

@Injectable({
  providedIn: 'root'
})
export class ReturnDetailsService {

  rmaDetails: BehaviorSubject<ReturnModel | null> = new BehaviorSubject(null);

  constructor() { }
}
