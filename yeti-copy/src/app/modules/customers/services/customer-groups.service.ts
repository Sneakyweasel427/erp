import { Injectable } from '@angular/core';
import { Cacheable } from 'ts-cacheable';
import { map } from 'rxjs/operators';
import { Observable } from 'rxjs';

import { ApiService } from 'src/app/core/services/api.service';
import { CollectionHandler } from 'src/app/core/models/collection-handler.model';
import { CustomerGroupModel } from '../models';

@Injectable({
  providedIn: 'root'
})
export class CustomerGroupsService {

  constructor(private api: ApiService) { }

  getCollectionHandler(): CollectionHandler<CustomerGroupModel> {
    return new CollectionHandler(this.api, 'customers-groups', CustomerGroupModel);
  }

  @Cacheable()
  getCustomerGroups(): Observable<CustomerGroupModel[]> {
    return this.api.get('customers-groups?page_size=999').pipe(
      map((value) => value.data.map(customerGroup => new CustomerGroupModel().hydrate(customerGroup)).sort((a, b) => a._id.localeCompare(b._id))
    ));
  }
}
