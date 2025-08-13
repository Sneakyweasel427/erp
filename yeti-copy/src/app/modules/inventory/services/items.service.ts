import { Injectable } from '@angular/core';
import { map } from 'rxjs/operators';
import { Cacheable } from 'ts-cacheable';

import { ApiService } from 'src/app/core/services/api.service';
import { CollectionHandler } from 'src/app/core/models/collection-handler.model';
import { ItemModel } from '../models/item.model';
import { ItemHistoryModel } from '../models/item-history.model';
import { ItemLocationModel, ItemPriceModel } from '../models';
import { SettingsModel } from '../../settings/models';

@Injectable({
  providedIn: 'root'
})
export class ItemsService {

  constructor(private api: ApiService) { }

  getCollectionHandler(): CollectionHandler<ItemModel> {
    return new CollectionHandler(this.api, 'items', ItemModel);
  }

  create(item: ItemModel) {
    return this.api.post('items', item.extract()).pipe(
      map((value) => new ItemModel().hydrate(value.data))
    );
  }

  getStats(filter?: string, search?: string) {
    return this.api.get('items/stats', { params: { f: filter, s: search } }).pipe(map(value => value.data));
  }

  @Cacheable()
  getStatuses() {
    return this.api.get('items/stats').pipe(map(value => value.data));
  }

  getItem(id: string, options: { lock?: string } = {}) {
    return this.api.get(`items/${id}`, { params: options }).pipe(
      map((value) => new ItemModel().hydrate(value.data))
    );
  }

  getLeadTime(itemId: string, location: string, qty: string) {
    return this.api.get('items/' + itemId + '/leadtime2', { params: { location, qty } }).pipe(map(response => response.data));
  }

  getInventory(itemId: string) {
    return this.api.get('items/' + itemId + '/inventory').pipe(
      map((value) => value.data)
    );
  }

  @Cacheable()
  getItemsLocations(): Observable<ItemLocationModel[]> {
    return this.api.get('items-locations?page_size=999').pipe(
      map((value) => value.data.map(itemLocation => new ItemLocationModel().hydrate(itemLocation)).filter(location => location.active === true))
    );
  }

  @Cacheable()
  getItemPriceList(): Observable<ItemPriceModel[]> {
    return this.api.get('items-pricelists?page=1&page_size=99').pipe(
      map((value) => value.data.map(itemPriceModel => new ItemPriceModel().hydrate(itemPriceModel)).sort((a, b) => a._id.localeCompare(b._id)))
    );
  }

  @Cacheable()
  getTags(): Observable<string[]> {
    return this.api.get('taglist/items?page_size=999').pipe(
      map((value) => (value && value.data && value.data.tags) || [])
    );
  }

  @Cacheable()
  getEcommIds(): Observable<string[]> {
    return this.api.get('taglist/ecommerce?page_size=999').pipe(
      map((value) => (value && value.data && value.data.tags) || [])
    );
  }

  @Cacheable()
  getCustomAttributes(): Observable<any[]> {
    return this.api.get('attributes/resource_attributes/items').pipe(
      map((value) => value.data)
    );
  }

  @Cacheable()
  getItemsSettings(): Observable<any> {
    return this.api.get('settings/items').pipe(
      map(response => new SettingsModel().hydrate(response.data))
    );
  }

  getHistory(itemId: string): CollectionHandler<ItemHistoryModel> {
    return new CollectionHandler(this.api, 'item-history/' + itemId, ItemHistoryModel);
  }

  update(item: ItemModel): Observable<ItemModel> {
    return this.api.put(`items/${item._id}`, item).pipe(
      map((value) => new ItemModel().hydrate(value.data))
    );
  }

  importItem(data: any): Observable<any> {
    return this.api.post('items/file-import', data);
  }
}
