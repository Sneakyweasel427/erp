import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

import { VendorModel } from '../../models';

@Injectable({
  providedIn: 'root'
})
export class VendorDetailsService {

  vendorDetails: BehaviorSubject<VendorModel | null> = new BehaviorSubject(null);

  constructor() {}
}

