import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

import { ClaimModel } from '../../models/claim.model';

@Injectable({
  providedIn: 'root'
})
export class ClaimDetailsService {

  claimDetails: BehaviorSubject<ClaimModel | null> = new BehaviorSubject(null);

  constructor() { }
}
