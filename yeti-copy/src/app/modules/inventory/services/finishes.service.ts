import { Injectable } from '@angular/core';
import { map } from 'rxjs/operators';
import { Cacheable } from 'ts-cacheable';

import { CollectionHandler } from 'src/app/core/models/collection-handler.model';
import { ApiService } from 'src/app/core/services/api.service';
import { FinishModel } from '../models/finish.model';


@Injectable({
  providedIn: 'root'
})
export class FinishesService {

  constructor(private api: ApiService) { }

  getCollectionHandler(): CollectionHandler<FinishModel> {
    return new CollectionHandler(this.api, 'attribute-values/FINISH', FinishModel);
  }

  @Cacheable()
  getFinishes(): Observable<FinishModel[]> {
    return this.api.get('attribute-values/FINISH?page_size=999').pipe(
      map((value) => value.data.values.map(status => new FinishModel().hydrate(status)).sort((a, b) => a.name.localeCompare(b.name))
      ));
  }
}
