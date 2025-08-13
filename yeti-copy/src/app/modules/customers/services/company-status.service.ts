import { Injectable } from '@angular/core';
import { Cacheable } from 'ts-cacheable';
import { map } from 'rxjs/operators';
import { Observable } from 'rxjs';

import { ApiService } from 'src/app/core/services/api.service';
import { CollectionHandler } from 'src/app/core/models/collection-handler.model';
import { CompanyStatusModel } from '../models';

@Injectable({
  providedIn: 'root'
})
export class CompanyStatusService {

  constructor(private api: ApiService) { }

  getCollectionHandler(): CollectionHandler<CompanyStatusModel> {
    return new CollectionHandler(this.api, 'company-status', CompanyStatusModel);
  }

  @Cacheable()
  getStatuses(): Observable<CompanyStatusModel[]> {
    return this.api.get('company-status?page_size=999').pipe(
      map((value) => value.data.map(status => new CompanyStatusModel().hydrate(status)).sort((a, b) => a.description.localeCompare(b.description))
    ));
  }
}
