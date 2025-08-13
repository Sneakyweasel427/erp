import { Injectable } from '@angular/core';
import { map } from 'rxjs/operators';
import { Cacheable } from 'ts-cacheable';

import { ApiService } from 'src/app/core/services/api.service';
import { CollectionHandler } from 'src/app/core/models/collection-handler.model';
import { ItemModel } from '../models/item.model';
import { SettingsModel } from '../../settings/models';

@Injectable({
  providedIn: 'root'
})
export class ComponentsService {

  constructor(private api: ApiService) { }

  getCollectionHandler(): CollectionHandler<ItemModel> {
    return new CollectionHandler(this.api, 'components', ItemModel);
  }

  getStats(filter?: string, search?: string) {
    return this.api.get('components/stats', { params: { f: filter, s: search } }).pipe(map(value => value.data));
  }

  @Cacheable()
  getComponentsSettings(): Observable<any> {
    return this.api.get('settings/components').pipe(
      map(response => new SettingsModel().hydrate(response.data))
    );
  }

}
