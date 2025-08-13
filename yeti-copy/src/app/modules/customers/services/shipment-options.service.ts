import { Injectable } from '@angular/core';
import { Cacheable } from 'ts-cacheable';
import { map } from 'rxjs/operators';
import { Observable } from 'rxjs';

import { ApiService } from 'src/app/core/services/api.service';
import { CollectionHandler } from 'src/app/core/models/collection-handler.model';
import { ShipmentOptionModel } from '../models';

@Injectable({
  providedIn: 'root'
})
export class ShipmentOptionsService {

  constructor(private api: ApiService) { }

  getCollectionHandler(): CollectionHandler<ShipmentOptionModel> {
    return new CollectionHandler(this.api, 'shipment-options', ShipmentOptionModel);
  }

  @Cacheable()
  getShipmentOptions(): Observable<ShipmentOptionModel[]> {
    return this.api.get('shipment-options?page_size=999').pipe(
      map((value) => value.data.map(shipmentOption => new ShipmentOptionModel().hydrate(shipmentOption)).sort((a, b) => a._id.localeCompare(b._id))
    ));
  }
}
