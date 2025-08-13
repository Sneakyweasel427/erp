import { Injectable } from '@angular/core';
import { Cacheable } from 'ts-cacheable';
import { map } from 'rxjs/operators';

import { CollectionHandler } from 'src/app/core/models/collection-handler.model';
import { ApiService } from 'src/app/core/services/api.service';
import { ItemLocationModel } from '../models';

@Injectable({
  providedIn: 'root'
})
export class LocationsService {

  constructor(private api: ApiService) { }

  getCollectionHandler(): CollectionHandler<ItemLocationModel> {
    return new CollectionHandler(this.api, 'items-locations', ItemLocationModel);
  }

  @Cacheable()
  getLocations(): Observable<ItemLocationModel[]> {
    return this.api.get('items-locations?page_size=999').pipe(
      map((value) => value.data.map(status => new ItemLocationModel().hydrate(status)).filter(location => location.active === true).sort((a, b) => a._id.localeCompare(b._id))
      ));
  }
}
