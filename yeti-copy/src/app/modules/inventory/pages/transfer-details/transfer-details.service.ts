import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

import { TransferModel } from '../../models';


@Injectable({
  providedIn: 'root'
})
export class TransferDetailsService {

  transferDetails: BehaviorSubject<TransferModel | null> = new BehaviorSubject(null);

  constructor() { }
}
