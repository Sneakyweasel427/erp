import { Injectable } from '@angular/core';
import { Cacheable } from 'ts-cacheable';
import { map } from 'rxjs/operators';
import { Observable } from 'rxjs';

import { ApiService } from 'src/app/core/services/api.service';
import { CollectionHandler } from 'src/app/core/models/collection-handler.model';
import { VendorStatusModel } from '../models';

@Injectable({
  providedIn: 'root'
})
export class VendorStatusService {

  constructor(private api: ApiService) {}

  getCollectionHandler(): CollectionHandler<VendorStatusModel> {
    return new CollectionHandler(this.api, 'vendor-status', VendorStatusModel);
  }

  @Cacheable()
  getStatuses(): Observable<VendorStatusModel[]> {
    return this.api.get('vendor-status?page_size=999').pipe(
      map((value) => value.data.map(status => new VendorStatusModel().hydrate(status))
    ));
  }
}
