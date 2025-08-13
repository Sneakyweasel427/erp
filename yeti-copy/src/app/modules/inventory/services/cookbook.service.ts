import { Injectable } from '@angular/core';
import { map } from 'rxjs/operators';

import { CollectionHandler } from 'src/app/core/models/collection-handler.model';
import { ApiService } from 'src/app/core/services/api.service';
import { ItemCookbookModel, ItemModel } from '../models';
import { ItemCookbookBuildResponse } from '../models/item-cookbook.model';

@Injectable({
  providedIn: 'root'
})
export class CookbooksService {

  constructor(private api: ApiService) { }

  getCollectionHandler(): CollectionHandler<ItemCookbookModel> {
    return new CollectionHandler(this.api, 'cookbook', ItemCookbookModel);
  }

  buildCookbook(cookbook: ItemCookbookModel, create?: boolean, allowIncomplete?: boolean): Observable<ItemCookbookBuildResponse> {
    const components = cookbook.components.map(component => Object.assign({ _id: component._id, type: component.type })).filter(component => !!component._id);
    const payload = { components, ignoreConstraints: cookbook.ignoreConstraints, create, allowIncomplete };

    return this.api.post(`cookbook/${cookbook._id}/build`, payload).pipe(
      map((response) => new ItemCookbookBuildResponse().hydrate({
        cookbook: response.data.cookbook ? new ItemCookbookModel().hydrate(response.data.cookbook) : null,
        item: response.data.item ? new ItemModel().hydrate(response.data.item) : null,
        images: response.data.images
      }))
    );
  }

  disassembleItem(itemId: string, cookbookId: string): Observable<ItemCookbookBuildResponse> {
    return this.api.get(`cookbook/${cookbookId}/disassemble/${itemId}`).pipe(
      map((response) => new ItemCookbookBuildResponse().hydrate({
        cookbook: new ItemCookbookModel().hydrate(response.data.cookbook),
        item: new ItemModel().hydrate(response.data.item),
        images: response.data.images
      }))
    );
  }
}
