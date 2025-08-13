import { Injectable } from '@angular/core';
import { Cacheable } from 'ts-cacheable';
import { map } from 'rxjs/operators';

import { CollectionHandler } from 'src/app/core/models/collection-handler.model';
import { ApiService } from 'src/app/core/services/api.service';
import { ItemPriceModel } from '../models';

@Injectable({
  providedIn: 'root'
})
export class PriceListsService {

  constructor(private api: ApiService) { }

  getCollectionHandler(): CollectionHandler<ItemPriceModel> {
    return new CollectionHandler(this.api, 'items-pricelists', ItemPriceModel);
  }

  @Cacheable()
  getPriceLists(): Observable<ItemPriceModel[]> {
    return this.api.get('items-pricelists?page_size=999').pipe(
      map((value) => value.data.map(status => new ItemPriceModel().hydrate(status)).sort((a, b) => a._id.localeCompare(b._id))
      ));
  }
}
