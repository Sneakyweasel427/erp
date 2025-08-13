import { Injectable } from '@angular/core';
import { map } from 'rxjs';

import { ApiService } from '../../../core/services';
import { CollectionHandler } from '../../../core/models/collection-handler.model';
import { ClaimModel } from '../models/claim.model';
import { Cacheable } from 'ts-cacheable';
import { SettingsModel } from '../models/settings.model';

@Injectable({
  providedIn: 'root'
})
export class ClaimsService {

  constructor(private api: ApiService) { }

  getCollectionHandler(): CollectionHandler<ClaimModel> {
    return new CollectionHandler(this.api, 'claims', ClaimModel);
  }

  getClaim(id: string, options: { lock?: string } = {}) {
    return this.api.get(`claims/${id}`, { params: options }).pipe(
      map((value) => new ClaimModel().hydrate(value.data))
    );
  }

  getStats(filter?: string, search?: string) {
    return this.api.get('claims/stats', { params: { f: filter, s: search } }).pipe(map(value => value.data));
  }

  @Cacheable()
  getStatuses() {
    return this.api.get('claims/stats').pipe(map(value => value.data));
  }

  @Cacheable()
  getClaimSettings() {
    return this.api.get('settings/claims').pipe(
      map(response => new SettingsModel().hydrate(response.data))
    );
  }

  create(claim: ClaimModel) {
    return this.api.post('claims', claim).pipe(
      map((value) => new ClaimModel().hydrate(value.data))
    );
  }

  update(claim: ClaimModel): Observable<ClaimModel> {
    return this.api.put(`claims/${claim._id}`, claim).pipe(
      map(value => new ClaimModel().hydrate(value.data))
    );
  }

  close(claimId, payload) {

    return this.api.post(`claims/${claimId}/resolve`, payload).pipe(
      map(value => new ClaimModel().hydrate(value.data))
    );
  }

  reopen(claimId: string) {
    return this.api.post(`claims/${claimId}/reopen`).pipe(
      map(value => new ClaimModel().hydrate(value.data))
    );
  }

  open(claimId: string) {
    const payload = { status: 'OPEN' };

    return this.api.put(`claims/${claimId}/status`, payload).pipe(
      map(value => new ClaimModel().hydrate(value.data))
    );
  }
}
