import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

import { ShipmentModel } from '../../models/shipment.model';

@Injectable({
  providedIn: 'root'
})
export class ShipmentDetailsService {

  shipmentDetails: BehaviorSubject<ShipmentModel | null> = new BehaviorSubject(null);

  constructor() { }
}
