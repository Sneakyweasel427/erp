import { Injectable } from '@angular/core';
import { Cacheable } from 'ts-cacheable';
import { map } from 'rxjs/operators';
import { Observable } from 'rxjs';

import { ApiService } from 'src/app/core/services/api.service';
import { CollectionHandler } from 'src/app/core/models/collection-handler.model';
import { ShipmentMethodModel } from '../models';

@Injectable({
  providedIn: 'root'
})
export class ShipmentMethodsService {

  constructor(private api: ApiService) { }

  getCollectionHandler(): CollectionHandler<ShipmentMethodModel> {
    return new CollectionHandler(this.api, 'shipment-methods', ShipmentMethodModel);
  }

  @Cacheable()
  getShipmentMethods(): Observable<ShipmentMethodModel[]> {
    return this.api.get('shipment-methods?page_size=999').pipe(
      map((value) => value.data.map(shipmentMethod => new ShipmentMethodModel().hydrate(shipmentMethod)).sort((a, b) => a.description.localeCompare(b.description))
    ));
  }
}
