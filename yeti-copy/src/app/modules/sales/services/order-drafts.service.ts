import { Injectable } from '@angular/core';
import { map } from 'rxjs/operators';

import { CollectionHandler } from '../../../core/models/collection-handler.model';
import { OrderModel } from '../models';
import { ApiService } from '../../../core/services';
import {Observable} from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class OrderDraftsService {

  constructor(private api: ApiService) { }

  getCollectionHandler(): CollectionHandler<OrderModel> {
    return new CollectionHandler(this.api, 'orders-drafts', OrderModel);
  }

  getStats(filter?: string, search?: string) {
    return this.api.get('orders-drafts/stats', { params: { f: filter, s: search } }).pipe(map(value => value.data));
  }

  getDraft(id: string, options: { lock?: string } = {}) {
    return this.api.get(`orders-drafts/${id}`, { params: options }).pipe(
      map((value) => new OrderModel().hydrate(value.data))
    );
  }

  update(order: OrderModel): Observable<OrderModel> {
    return this.api.put(`orders-drafts/${order._id}`, order).pipe(
      map(value => new OrderModel().hydrate(value.data))
    );
  }
}
