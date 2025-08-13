import { Injectable } from '@angular/core';
import { map } from 'rxjs/operators';

import { ApiService } from '../../../core/services';
import { CollectionHandler } from '../../../core/models/collection-handler.model';
import { CreditModel } from '../models/credit.model';
import { ItemCreditHistoryModel } from '../models/item-credit-history.model';
import { Cacheable } from 'ts-cacheable';
import { SettingsModel } from '../../settings/models';

@Injectable({
  providedIn: 'root'
})

export class CreditsService {
  constructor(private api: ApiService) { }

  getCollectionHandler(): CollectionHandler<CreditModel> {
    return new CollectionHandler(this.api, 'credits', CreditModel);
  }

  getCredit(id: string) {
    return this.api.get(`credits/${id}`).pipe(
      map((value) => new CreditModel().hydrate(value.data))
    );
  }

  getHistoryByItem(id: string) {
    return this.api.get(`credits/searchitem/${id}`).pipe(map(value => value.data));
    // return new CollectionHandler(this.api, `credits/searchitem/${id}`, ItemCreditHistoryModel);
  }

  getStats(filter?: string, search?: string) {
    return this.api.get('credits/stats', {params: {f: filter, s: search} }).pipe(map(value => value.data));
  }

  sendConfirmation(id: string, options: { to?: string, others?: string[] }) {
    return this.api.post(`credits/${id}/email`, { options: options }).pipe(
      map(value => value.data)
    );
  }

  @Cacheable()
  getStatuses() {
    return this.api.get('credits/stats' ).pipe(map(value => value.data));
  }

  @Cacheable()
  getCreditsSettings(): Observable<any> {
    return this.api.get('settings/credits').pipe(
      map(response => new SettingsModel().hydrate(response.data))
    );
  }

  create(credit: CreditModel, options: {send_email?: boolean} = {}) {
    return this.api.post('credits', credit, {params: options}).pipe(
      map((value) => new CreditModel().hydrate(value.data))
    );
  }

}
