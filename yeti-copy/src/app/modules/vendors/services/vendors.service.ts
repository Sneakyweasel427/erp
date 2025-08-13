import { Injectable } from '@angular/core';
import { map } from 'rxjs/operators';
import { Observable } from 'rxjs';
import { Cacheable } from 'ts-cacheable';

import { VendorModel } from '../models';
import { ApiService } from 'src/app/core/services/api.service';
import { CollectionHandler } from 'src/app/core/models/collection-handler.model';
import { AddressBookContact } from '../../address-book/components/address-book/address-book.component';
import { SettingsModel } from '../../settings/models';

interface CollisionInput {
  address: {
    city: string;
    country: string;
    isValid: string;
    state: string;
    street: string;
    zip: string;
  };
  contactname: string;
  vendname: string;
  email: string[];
  fax: string[];
  phone: string[];
}

export interface CollisionProperties {
  vendWeight: number;
}

@Injectable({
  providedIn: 'root'
})
export class VendorsService {
  constructor(private api: ApiService) {}

  getCollectionHandler(): CollectionHandler<VendorModel> {
    return new CollectionHandler(this.api, 'vendors', VendorModel);
  }

  getVendor(id: string, options: { lock?: string } = {}) {
    let url = `vendors/${id}`;

    if (options.lock) {
      url += `?lock=${options.lock}`;
    }

    return this.api.get(url).pipe(
      map((value) =>  new VendorModel().hydrate(value.data))
    );
  }

  searchVendors(search?: string): Observable<VendorModel[]> {
    return this.api.get('vendors?page_size=99', {params: {s: search}}).pipe(
      map((value) => value.data.map(vendor => new VendorModel().hydrate(vendor)))
    );
  }

  getStats(filter?: string, search?: string) {
    return this.api.get('vendors/stats', { params: { f: filter, s: search } }).pipe(map(value => value.data));
  }

  @Cacheable()
  getStatuses() {
    return this.api.get('vendors/stats').pipe(map(value => value.data));
  }

  @Cacheable()
  getVendorSettings(): Observable<any> {
    return this.api.get('settings/vendors').pipe(
      map(response => new SettingsModel().hydrate(response.data))
    );
  }

  create(vendor: VendorModel) {
    return this.api.post('vendors', vendor).pipe(
      map((value) =>  new VendorModel().hydrate(value.data))
    );
  }

  detectCollision(data: CollisionInput): Observable<(VendorModel | CollisionProperties)[]> {
    return this.api.post('vendors/detect_collision', data).pipe(
      map(value => value.data)
    );
  }

  update(vendor: VendorModel): Observable<VendorModel> {
    return this.api.put(`vendors/${vendor._id}`, vendor).pipe(
      map(value =>  new VendorModel().hydrate(value.data))
    );
  }

  updateVendorAddressBook(vendorId: string, addressBook: AddressBookContact[]): Observable<AddressBookContact[]> {
    return this.api.put(`vendors/${vendorId}/addressbook`, addressBook).pipe(
      map((result) => result.data && result.data.addressbook || [])
    );
  }
}
