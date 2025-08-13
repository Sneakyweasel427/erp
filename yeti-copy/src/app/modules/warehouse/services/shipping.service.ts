import {Injectable} from '@angular/core';
import {ApiService} from '../../../core/services';
import {CollectionHandler} from '../../../core/models/collection-handler.model';
import {OrderModel} from '../../sales/models';
import {ShipmentModel} from '../models/shipment.model';
import {map} from 'rxjs/operators';
import {Cacheable} from 'ts-cacheable';
import {SettingsModel} from '../../returns/models/settings.model';

@Injectable({
  providedIn: 'root'
})
export class ShippingService {

  constructor(private api: ApiService) {
  }

  getCollectionHandler(): CollectionHandler<OrderModel | ShipmentModel> {
    return new CollectionHandler(this.api, 'warehouse/shipping', OrderModel || ShipmentModel);
  }

  getStats(filter?: string, search?: string) {
    return this.api.get('warehouse/shipping/stats', {params: {f: filter, s: search} }).pipe(
      map(value => value.data)
    );
  }

  @Cacheable()
  getStatuses() {
    return this.api.get('warehouse/shipping/stats' ).pipe(map(value => value.data));
  }

  @Cacheable()
  getShippingSettings() {
    return this.api.get('settings/shipments').pipe(
      map(response => new SettingsModel().hydrate(response.data))
    );
  }

  pack(order: OrderModel): Observable<OrderModel> {
    return this.api.post(`warehouse/shipping/${order._id}/pack`).pipe(
      map(value => new OrderModel().hydrate(value.data))
    );
  }

  unpack(order: OrderModel): Observable<OrderModel> {
    return this.api.post(`warehouse/shipping/${order._id}/unpack`).pipe(
      map(value => new OrderModel().hydrate(value.data))
    );
  }

}
