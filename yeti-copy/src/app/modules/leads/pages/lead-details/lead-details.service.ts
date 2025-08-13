import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

import { LeadModel } from '../../models/lead.model';

@Injectable({
    providedIn: 'root'
})
export class LeadDetailsService {

    leadDetails: BehaviorSubject<LeadModel | null> = new BehaviorSubject(null);

    constructor() { }

}
