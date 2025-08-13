import { Injectable } from '@angular/core';
import { map } from 'rxjs/operators';
import { Cacheable } from 'ts-cacheable';

import { CollectionHandler } from 'src/app/core/models/collection-handler.model';
import { ApiService } from 'src/app/core/services/api.service';
import { MaterialModel } from '../models/material.model';

@Injectable({
  providedIn: 'root'
})
export class MaterialsService {

  constructor(private api: ApiService) { }

  getCollectionHandler(): CollectionHandler<MaterialModel> {
    return new CollectionHandler(this.api, 'attribute-values/MATERIALS', MaterialModel);
  }

  @Cacheable()
  getMaterials(): Observable<MaterialModel[]> {
    return this.api.get('attribute-values/MATERIALS?page_size=999').pipe(
      map((value) => value.data.values.map(status => new MaterialModel().hydrate(status)).sort((a, b) => a.name.localeCompare(b.name))
      ));
  }
}
