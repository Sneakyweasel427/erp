import { Injectable } from '@angular/core';
import { map } from 'rxjs/operators';
import { Cacheable } from 'ts-cacheable';
import { Observable } from 'rxjs';

import { CollectionHandler } from '../../../core/models/collection-handler.model';
import { OrderModel } from '../models';
import { ApiService } from '../../../core/services';
import { CreditCardModel } from '../../../shared/models/credit-card.model';
import { SettingsModel } from '../../settings/models';

@Injectable({
  providedIn: 'root'
})
export class OrdersService {

  constructor(private api: ApiService) { }

  getCollectionHandler(): CollectionHandler<OrderModel> {
    return new CollectionHandler(this.api, 'orders', OrderModel);
  }

  getStats(filter?: string, search?: string) {
    return this.api.get('orders/stats', { params: { f: filter, s: search } }).pipe(map(value => value.data));
  }

  @Cacheable()
  getStatuses() {
    return this.api.get('orders/stats').pipe(map(value => value.data));
  }

  update(order: OrderModel): Observable<OrderModel> {
    return this.api.put(`orders/${order._id}`, order.extract()).pipe(
      map(value => new OrderModel().hydrate(value.data))
    );
  }

  approve(order: OrderModel, options: { to?: string } = {}): Observable<OrderModel> {
    return this.api.post(`orders/${order._id}/approve`, { options: options }, order.extract()).pipe(
      map(value => new OrderModel().hydrate(value.data))
    );
  }

  hold(order: OrderModel, code: string, text: string): Observable<OrderModel> {
    return this.api.post(`orders/${order._id}/hold`, {code: code, text : text}, order.extract()).pipe(
      map(value => new OrderModel().hydrate(value.data))
    );
  }

  cancel(order: OrderModel, options: { to?: string } = {}, reason: string = '', code: string = ''): Observable<OrderModel> {
    return this.api.post(`orders/${order._id}/cancel`,{ options: options, text: reason, code: code }, order.extract()).pipe(
      map(value => new OrderModel().hydrate(value.data))
    );
  }

  snooze(order: OrderModel, snoozeUntil:number): Observable<OrderModel> {
    return this.api.post(`orders/${order._id}/snooze`, {snoozeUntil: snoozeUntil}, order.extract()).pipe(
      map(value => new OrderModel().hydrate(value.data))
    );
  }

  unsnooze(order: OrderModel): Observable<OrderModel> {
    return this.api.post(`orders/${order._id}/unsnooze`, order.extract()).pipe(
      map(value => new OrderModel().hydrate(value.data))
    );
  }

  reopen(order: OrderModel): Observable<OrderModel> {
    return this.api.post(`orders/${order._id}/reopen`, order.extract()).pipe(
      map(value => new OrderModel().hydrate(value.data))
    );
  }

  convert(order: OrderModel): Observable<OrderModel> {
    return this.api.post(`orders/${order._id}/convert`, order.extract()).pipe(
      map(value => new OrderModel().hydrate(value.data))
    );
  }

  changeCustomer(order: OrderModel, custno : string): Observable<OrderModel> {
    return this.api.post(`orders/${order._id}/change-customer`, {custno: custno }, order.extract()).pipe(
      map(value => new OrderModel().hydrate(value.data))
    );
  }

  release(order: OrderModel): Observable<OrderModel> {
    return this.api.post(`orders/${order._id}/release`, order.extract()).pipe(
      map(value => new OrderModel().hydrate(value.data))
    );
  }

  approveQuote(order: OrderModel, options: { to?: string } = {}): Observable<OrderModel> {
    return this.api.post(`orders/${order._id}/approve-quote`, { options: options }, order.extract()).pipe(
      map(value => new OrderModel().hydrate(value.data))
    );
  }

  sendConfirmation(id: string, options: { to?: string, others?: string[] }, ccAuthForm?: boolean) {
    return this.api.post(`orders/${id}/email`, { options: options }, { params: { ccAuthForm: ccAuthForm } }).pipe(
      map(value => value.data)
    );
  }

  create(order: OrderModel) {
    return this.api.post('orders', order.extract()).pipe(
      map((value) => new OrderModel().hydrate(value.data))
    );
  }

  getOrder(id: string, options: { lock?: string } = {}) {
    return this.api.get(`orders/${id}`, { params: options }).pipe(
      map((value) => new OrderModel().hydrate(value.data))
    );
  }

  getOrderShippingStatus(id: string) {
    return this.api.get(`orders/${id}/status`).pipe(
      map(value => value.data)
    );
  }

  getOrderPoStatus(id: string) {
    return this.api.get(`orders/${id}/postatus`).pipe(
      map(value => value.data)
    );
  }

  deleteOrderCreditCard(orderId: string) {
    return this.api.delete(`orders/${orderId}/creditcard`);
  }

  saveOrderCreditCard(orderId: string, creditCard: CreditCardModel) {
    const payload = creditCard.extract(['creditCard', 'billingAddress']);

    return this.api.post(`orders/${orderId}/creditcard`, payload).pipe(
      map(value => value.data)
    );
  }

  addCcToOrder(orderId: string, creditCardId: string) {
    return this.api.post(`orders/${orderId}/creditcard/${creditCardId}`).pipe(
      map(value => value.data)
    );
  }

  getOpenOrdersByItem(itemId: string){
    return this.api.get(`orders/items/${itemId}`).pipe(
      map(value => value.data)
    );
  }

  @Cacheable()
  getOrderSettings(): Observable<any> {
    return this.api.get('settings/orders').pipe(
      map(response => new SettingsModel().hydrate(response.data))
    );
  }

  @Cacheable()
  getTags(): Observable<string[]> {
    return this.api.get('taglist/orders?page_size=999').pipe(
      map((value) => (value && value.data && value.data.tags) || [])
    );
  }

  getItemSo(itemId: string, location?: string) {
    return this.api.get(`orders/items/${ itemId }${ location ? '/' + location : ''}`).pipe(
      map(value => value.data)
    );
  }

  unlockOrder(orderId): Observable<OrderModel> {
    return this.api.post(`orders/${orderId}/unlock`).pipe(
      map(value => new OrderModel().hydrate(value.data))
    );
  }

  createPo(orderId: string): Observable<OrderModel> {
    return this.api.post(`orders/${orderId}/create-po`).pipe(
      map(value => new OrderModel().hydrate(value.data))
    );
  }
}
