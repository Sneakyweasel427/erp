import { Injectable } from '@angular/core';
import { map } from 'rxjs/operators';
import { Cacheable } from 'ts-cacheable';

import { CollectionHandler } from 'src/app/core/models/collection-handler.model';
import { ApiService } from 'src/app/core/services/api.service';
import { CategoriesModel } from '../models/categories.model';

@Injectable({
  providedIn: 'root'
})
export class CategoriesService {

  constructor(private api: ApiService) { }

  getCollectionHandler(): CollectionHandler<CategoriesModel> {
    return new CollectionHandler(this.api, 'items-categories', CategoriesModel);
  }

  @Cacheable()
  getCategories(): Observable<CategoriesModel[]> {
    return this.api.get('items-categories?page_size=999').pipe(
      map((value) => value.data.map(status => new CategoriesModel().hydrate(status)).sort((a, b) => a.name.localeCompare(b.name))
      ));
  }
}

