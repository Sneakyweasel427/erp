import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

import { SalesRepModel } from '../../models/sales-rep.model';

@Injectable({
    providedIn: 'root'
})
export class SalesRepDetailsService {

    salesRepDetails: BehaviorSubject<SalesRepModel | null> = new BehaviorSubject(null);

    constructor() { }
}
