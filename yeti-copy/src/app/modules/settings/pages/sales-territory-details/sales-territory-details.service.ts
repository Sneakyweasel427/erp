import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

import { SalesTerritoryModel } from '../../models/sales-territory.model';

@Injectable({
    providedIn: 'root'
})
export class SalesTerritoryDetailsService {

    salesTerritoryDetails: BehaviorSubject<SalesTerritoryModel | null> = new BehaviorSubject(null);

    constructor() { }
}
