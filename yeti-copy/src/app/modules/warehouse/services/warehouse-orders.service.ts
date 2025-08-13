import { Injectable } from '@angular/core';
import { map } from 'rxjs/operators';
import { Cacheable } from 'ts-cacheable';

import { ApiService } from '../../../core/services';
import { CollectionHandler } from '../../../core/models/collection-handler.model';
import { OrderModel } from '../../sales/models';
import { ShipmentModel } from '../models/shipment.model';
import { SettingsModel } from '../../settings/models';


@Injectable({
  providedIn: 'root'
})
export class WarehouseOrdersService {

  constructor(private api: ApiService) { }

  getCollectionHandler(): CollectionHandler<OrderModel> {
    return new CollectionHandler(this.api, 'warehouse/orders', OrderModel);
  }

  getWarehouseOrder(id: string, options: {lock?: string} = {}) {
    return this.api.get(`warehouse/orders/${id}`, {params: options}).pipe(
      map((value) => new OrderModel().hydrate(value.data))
    );
  }

  getStats(filter?: string, search?: string) {
    return this.api.get('warehouse/orders/stats', {params: {f: filter, s: search} }).pipe(
      map(value => value.data)
    );
  }

  @Cacheable()
  getStatuses() {
    return this.api.get('warehouse/orders/stats' ).pipe(map(value => value.data));
  }

  @Cacheable()
  getWarehouseOrderSettings(): Observable<any> {
    return this.api.get('settings/warehouse/orders').pipe(
      map(response => new SettingsModel().hydrate(response.data))
    );
  }

  update(order: OrderModel): Observable<OrderModel> {
    return this.api.put(`orders/${order._id}`, order).pipe(
      map(value => new OrderModel().hydrate(value.data))
    );
  }

  pack(order: OrderModel): Observable<OrderModel> {
    return this.api.post(`orders/${order._id}/pack`).pipe(
      map(value => new OrderModel().hydrate(value.data))
    );
  }

  unpack(order: OrderModel): Observable<OrderModel> {
    return this.api.post(`orders/${order._id}/unpack`).pipe(
      map(value => new OrderModel().hydrate(value.data))
    );
  }

  createShipment(order: OrderModel): Observable<ShipmentModel> {
    return this.api.post(`shipments`, order).pipe(
      map(value => new ShipmentModel().hydrate(value.data))
    );
  }
}
