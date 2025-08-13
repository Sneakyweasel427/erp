import { CustomerCredit } from '../models/customer.model';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { Cacheable } from 'ts-cacheable';

import { CustomerModel } from '../models';
import { ApiService } from 'src/app/core/services/api.service';
import { CollectionHandler } from 'src/app/core/models/collection-handler.model';
import { AddressBookContact } from 'src/app/modules/address-book/components/address-book/address-book.component';
import { CreditCardModel } from 'src/app/shared/models';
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
  custname: string;
  email: string[];
  fax: string[];
  phone: string[];
}

@Injectable({
  providedIn: 'root'
})
export class CustomersService {
  constructor(private api: ApiService) { }

  getCollectionHandler(): CollectionHandler<CustomerModel> {
    return new CollectionHandler(this.api, 'customers', CustomerModel);
  }

  getStats(filter?: string, search?: string) {
    return this.api.get('customers/stats', { params: { f: filter, s: search } }).pipe(
      map(value => value.data)
    );
  }

  @Cacheable()
  getStatuses() {
    return this.api.get('customers/stats').pipe(
      map(value => value.data)
    );
  }

  getCustomer(id: string, options: { lock?: string } = {}) {
    return this.api.get(`customers/${id}`, { params: options }).pipe(
      map((value) => new CustomerModel().hydrate(value.data))
    );
  }

  create(customer: CustomerModel) {
    return this.api.post('customers', customer).pipe(
      map((value) => new CustomerModel().hydrate(value.data))
    );
  }

  detectCollision(data: CollisionInput): Observable<(CustomerModel | { custWeight: number })[]> {
    return this.api.post('customers/detect_collision', data).pipe(
      map(value => value.data)
    );
  }

  update(customer: CustomerModel): Observable<CustomerModel> {
    return this.api.put(`customers/${customer._id}`, customer).pipe(
      map(value => new CustomerModel().hydrate(value.data))
    );
  }

  updateCustomerStatus(customerId: string, status: string): Observable<CustomerModel> {
    return this.api.put(`customers/${customerId}/status/${status}`).pipe(
      map((value) => new CustomerModel().hydrate(value.data))
    );
  }

  getCustomerCards(customerId: string): Observable<CreditCardModel[]> {
    return this.api.get(`customers/${customerId}/creditcards`).pipe(
      map((value) => value.data.map(customerCard => new CreditCardModel().hydrate(customerCard)))
    );
  }

  saveCustomerCard(customerId: string, creditCard: CreditCardModel) {
    const payload = creditCard.extract(['creditCard', 'billingAddress']);

    return this.api.post(`customers/${customerId}/creditcards`, payload).pipe(
      map(value => value.data)
    );
  }

  deleteCustomerCreditCard(customerId: string, creditCardId: string) {
    return this.api.delete(`customers/${customerId}/creditcards/${creditCardId}`);
  }

  updateCustomerCreditRatings(customerId: string, ratings: CustomerCredit): Observable<CustomerModel> {
    return this.api.post(`customers/${customerId}/creditratings/ratings`, ratings).pipe(
      map(value => new CustomerModel().hydrate(value.data))
    );
  }

  updateCustomerAddressBook(customerId: string, addressBook: AddressBookContact[]): Observable<AddressBookContact[]> {
    return this.api.put(`customers/${customerId}/addressbook`, addressBook).pipe(
      map((result) => result.data && result.data.addressbook || [])
    );
  }

  getCustomerCreditsItems(customerId: string): Observable<CreditCardModel[]> {
    return this.api.get(`customers/${customerId}/credits/items`).pipe(map(value => value.data));
  }
  getCustomeInvoicesItems(customerId: string): Observable<CreditCardModel[]> {
    return this.api.get(`customers/${customerId}/invoices/items`).pipe(map(value => value.data));
  }

  @Cacheable()
  getCustomerSettings(): Observable<any> {
    return this.api.get('settings/customers').pipe(
      map(response => new SettingsModel().hydrate(response.data))
    );
  }

  unlockCustomer(customerId): Observable<CustomerModel> {
    return this.api.post(`customers/${customerId}/unlock`).pipe(
      map(value => new CustomerModel().hydrate(value.data))
    );
  }

}
