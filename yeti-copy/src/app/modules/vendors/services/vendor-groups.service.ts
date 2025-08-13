import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { Injectable } from '@angular/core';
import { Cacheable } from 'ts-cacheable';

import { VendorGroupModel } from '../models';
import { ApiService } from '../../../core/services';


@Injectable({
  providedIn: 'root'
})
export class VendorGroupsService {

  constructor(private api: ApiService) {}

  @Cacheable()
  getVendorGroups(): Observable<VendorGroupModel[]> {
    return this.api.get('vendors-groups?page_size=999').pipe(
      map((value) => value.data.map(vendorGroup => new VendorGroupModel().hydrate(vendorGroup)))
    );
  }
}
