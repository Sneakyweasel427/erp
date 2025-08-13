import { Injectable } from '@angular/core';
import { map } from 'rxjs/operators';
import { Cacheable } from 'ts-cacheable';

import { CollectionHandler } from 'src/app/core/models/collection-handler.model';
import { ApiService } from 'src/app/core/services/api.service';
import { ColorsModel } from '../models/colors.model';

@Injectable({
  providedIn: 'root'
})
export class ColorsService {

  constructor(private api: ApiService) { }

  getCollectionHandler(): CollectionHandler<ColorsModel> {
    return new CollectionHandler(this.api, 'attribute-values/COLORS', ColorsModel);
  }

  @Cacheable()
  getColors(): Observable<ColorsModel[]> {
    return this.api.get('attribute-values/COLORS?page_size=999').pipe(
      map((value) => value.data.values.map(status => new ColorsModel().hydrate(status)).sort((a, b) => a.name.localeCompare(b.name))
      ));
  }
}
