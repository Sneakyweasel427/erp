import { Injectable } from '@angular/core';
import { Cacheable } from 'ts-cacheable';
import { map } from 'rxjs/operators';

import { CollectionHandler } from 'src/app/core/models/collection-handler.model';
import { ApiService } from 'src/app/core/services/api.service';
import { CollectionModel } from '../models/collection.model';

@Injectable({
  providedIn: 'root'
})
export class CollectionsService {

  constructor(private api: ApiService) { }

  getCollectionHandler(): CollectionHandler<CollectionModel> {
    return new CollectionHandler(this.api, 'items-collections', CollectionModel);
  }

  @Cacheable()
  getCollections(): Observable<CollectionModel[]> {
    return this.api.get('items-collections?page_size=999').pipe(
      map((value) => value.data.map(collection => new CollectionModel().hydrate(collection)).sort((a, b) => a.name.localeCompare(b.name))
      ));
  }
}
