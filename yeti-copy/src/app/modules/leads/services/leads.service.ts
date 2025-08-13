import { Injectable } from '@angular/core';
import { map } from 'rxjs/operators';
import isEmpty from 'ramda/src/isEmpty';
import { Observable } from 'rxjs';
import { Cacheable } from 'ts-cacheable';

import { ApiService } from '../../../core/services';
import { CollectionHandler } from '../../../core/models/collection-handler.model';
import { LeadModel } from '../models/lead.model';
import { LeadListModel } from '../models/lead-list.model';
import { SettingsModel } from '../../settings/models';

@Injectable({
  providedIn: 'root'
})
export class LeadsService {

  constructor(private api: ApiService) { }

  private createModel(data) {
    if (isEmpty(data)) { return null; }

    return new LeadModel().hydrate(data);
  }

  getCollectionHandler(): CollectionHandler<LeadModel> {
    return new CollectionHandler(this.api, 'leads', LeadModel);
  }

  create(lead: LeadModel) {
    return this.api.post('leads', lead).pipe(
      map((value) => this.createModel(value.data))
    );
  }

  getStats(filter?: string, search?: string) {
    return this.api.get('leads/stats', { params: { f: filter, s: search } }).pipe(
      map(value => value.data)
    );
  }

  @Cacheable()
  getStatuses() {
    return this.api.get('leads/stats').pipe(
      map(value => value.data)
    );
  }

  @Cacheable()
  getLeadSettings(): Observable<any> {
    return this.api.get('settings/leads').pipe(
      map(response => new SettingsModel().hydrate(response.data))
    );
  }

  update(lead: LeadModel): Observable<LeadModel> {
    return this.api.put(`leads/${lead._id}`, lead).pipe(
      map((value) => this.createModel(value.data))
    );
  }

  getLead(id: string, options: { lock?: string } = {}) {
    return this.api.get(`leads/${id}`, { params: options }).pipe(
      map(response => this.createModel(response.data))
    );
  }

  deleteLead(id: string) {
    return this.api.delete(`leads/${id}`);
  }

  getLeadLists(): CollectionHandler<LeadListModel> {
    return new CollectionHandler(this.api, 'lead-lists', LeadListModel);
  }

}
