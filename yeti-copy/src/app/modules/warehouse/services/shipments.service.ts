import { Injectable } from '@angular/core';
import { map } from 'rxjs';
import { Cacheable } from 'ts-cacheable';

import { ApiService } from '../../../core/services';
import { CollectionHandler } from '../../../core/models/collection-handler.model';
import { ShipmentModel } from '../models/shipment.model';

@Injectable({
  providedIn: 'root'
})
export class ShipmentsService {

  constructor(private api: ApiService) { }

  getCollectionHandler(): CollectionHandler<ShipmentModel> {
    return new CollectionHandler(this.api, 'shipments', ShipmentModel);
  }

  getShipment(id: string, options: { lock?: string } = {}) {
    return this.api.get(`shipments/${id}`, {params: options}).pipe(
      map((value) => new ShipmentModel().hydrate(value.data))
    );
  }

  getStats(filter?: string, search?: string) {
    return this.api.get('shipments/stats', {params: {f: filter, s: search} }).pipe(map(value => value.data));
  }

  @Cacheable()
  getStatuses() {
    return this.api.get('shipments/stats' ).pipe(map(value => value.data));
  }

  create(payload): Observable<ShipmentModel> {
    return this.api.post('shipments', payload).pipe(
      map(value => new ShipmentModel().hydrate(value.data))
    );
  }

  update(shipment: ShipmentModel): Observable<ShipmentModel> {
    return this.api.put(`shipments/${shipment._id}`, shipment).pipe(
      map(value => new ShipmentModel().hydrate(value.data))
    );
  }

  invoice(shipmentId: string, payload): Observable<ShipmentModel> {
    return this.api.post(`shipments/${shipmentId}/invoice`, payload).pipe(
      map(value => new ShipmentModel().hydrate(value.data))
    );
  }

  ship(shipment: ShipmentModel): Observable<ShipmentModel> {
    return this.api.post(`shipments/${shipment._id}/ship`, shipment).pipe(
      map(value => new ShipmentModel().hydrate(value.data))
    );
  }

  cancel(shipment: ShipmentModel): Observable<ShipmentModel> {
    return this.api.post(`shipments/${shipment._id}/delete`).pipe(
      map(value => new ShipmentModel().hydrate(value.data))
    );
  }

  uninvoice(shipment: ShipmentModel): Observable<ShipmentModel> {
    return this.api.post(`shipments/${shipment._id}/uninvoice`).pipe(
      map(value => new ShipmentModel().hydrate(value.data))
    );
  }

  getItemPk(itemId: string, location?: string) {
    return this.api.get(`shipments/items/${ itemId }${ location ? '/' + location : ''}`).pipe(
      map(value => value.data)
    );
  }

  getPackingLabels(shipment: ShipmentModel, format: 'pdf' | 'zpl', shipunit: string, count: number) {
    return this.api.get(`shipments/${shipment._id}/print/packing-labels` + (shipunit ? ('/' + shipunit) : ''), {
      params: { format, copies: count.toString() },
      responseType: format === 'pdf' ? 'arraybuffer' : 'text/html',
      observe: 'response'
    });
  }

  getShippingLabels(shipment: ShipmentModel, format: 'pdf' | 'zpl', shipunit: string, count: number) {
    return this.api.get(`shipments/${shipment._id}/print/shipping-labels` + (shipunit ? ('/' + shipunit) : ''), {
      params: { format, copies: count.toString() },
      responseType: format === 'pdf' ? 'arraybuffer' : 'text/html',
      observe: 'response'
    });
  }
}
