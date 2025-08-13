import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

import { ApiService } from '../../../core/services';
import { GlAccountModel } from '../models/gl-account.model';
import { CollectionHandler } from '../../../core/models/collection-handler.model';

@Injectable({
  providedIn: 'root'
})
export class GlAccountsService {

  constructor(private api: ApiService) { }

  getCollectionHandler(): CollectionHandler<GlAccountModel> {
    return new CollectionHandler(this.api, 'glaccounts', GlAccountModel);
  }

  getGlAccounts(): Observable<GlAccountModel[]> {
    return this.api.get('glaccounts?page_size=999').pipe(
      map((value) => value.data.map(glAccount => new GlAccountModel().hydrate(glAccount)))
    );
  }
}
