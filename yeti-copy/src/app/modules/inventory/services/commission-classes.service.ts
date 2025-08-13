import { Injectable } from '@angular/core';
import { map } from 'rxjs/operators';
import { Cacheable } from 'ts-cacheable';

import { CollectionHandler } from 'src/app/core/models/collection-handler.model';
import { ApiService } from 'src/app/core/services/api.service';
import { CommissionClassModel } from '../models/commission-class.model';

@Injectable({
  providedIn: 'root'
})
export class CommissionClassesService {

  constructor(private api: ApiService) { }

  getCollectionHandler(): CollectionHandler<CommissionClassModel> {
    return new CollectionHandler(this.api, 'commission-classes', CommissionClassModel);
  }

  @Cacheable()
  getCommissionClasses(): Observable<CommissionClassModel[]> {
    return this.api.get('commission-classes?page_size=999').pipe(
      map((value) => value.data.map(status => new CommissionClassModel().hydrate(status)).sort((a, b) => a._id.localeCompare(b._id))
      ));
  }
}
