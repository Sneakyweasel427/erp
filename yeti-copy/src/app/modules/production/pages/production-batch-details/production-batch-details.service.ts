import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { BatchModel } from '../../models/batch.model';


@Injectable({
  providedIn: 'root'
})
export class ProductionBatchDetailsService {

  productionBatchDetails: BehaviorSubject<BatchModel | null > = new BehaviorSubject(null);

  constructor() { }
}

