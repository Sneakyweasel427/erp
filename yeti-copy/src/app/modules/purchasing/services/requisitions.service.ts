import { Injectable } from '@angular/core';
import { map } from 'rxjs/operators';
import { Cacheable } from 'ts-cacheable';
import { Observable } from 'rxjs';

import { CollectionHandler } from '../../../core/models/collection-handler.model';
import { ApiService } from '../../../core/services';
import { RequisitionModel } from '../models/requisition.model';
import { SettingsModel } from '../../settings/models';

@Injectable({
  providedIn: 'root'
})
export class RequisitionsService {
  constructor(private api: ApiService) { }

  getCollectionHandler(): CollectionHandler<RequisitionModel> {
    return new CollectionHandler(this.api, 'requisitions', RequisitionModel);
  }

  getStats(filter?: string, search?: string) {
    return this.api.get('requisitions/stats', { params: { f: filter, s: search } }).pipe(
      map(value => value.data)
    );
  }

  @Cacheable()
  getStatuses() {
    return this.api.get('requisitions/stats').pipe(
      map(value => value.data)
    );
  }

  getRequisition(id: string, options: { lock?: string } = {}) {
    return this.api.get(`requisitions/${id}`, { params: options }).pipe(
      map((value) => new RequisitionModel().hydrate(value.data))
    );
  }

  update(requisition: RequisitionModel): Observable<RequisitionModel> {
    return this.api.put(`requisitions/${requisition._id}`, requisition).pipe(
      map(value => new RequisitionModel().hydrate(value.data))
    );
  }

  create(requisition: RequisitionModel) {
    return this.api.post('requisitions', requisition.extract()).pipe(
      map((value) => new RequisitionModel().hydrate(value.data))
    );
  }

  approveRequisition(requisitionId: string): Observable<RequisitionModel> {
    return this.api.post(`requisitions/${requisitionId}/approve`).pipe(
      map((value) => new RequisitionModel().hydrate(value.data))
    );
  }

  cancelRequisition(requisitionId: string): Observable<RequisitionModel> {
    return this.api.post(`requisitions/${requisitionId}/cancel`).pipe(
      map((value) => new RequisitionModel().hydrate(value.data))
    );
  }

  @Cacheable()
  getRequisitionsSettings(): Observable<any> {
    return this.api.get('settings/requisitions').pipe(
      map(response => new SettingsModel().hydrate(response.data))
    );
  }
}
