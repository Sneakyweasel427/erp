import { Injectable } from '@angular/core';
import { map } from 'rxjs/operators';
import { Cacheable } from 'ts-cacheable';

import { ApiService } from '../../../core/services';
import { GlAccountModel } from '../models/gl-account.model';
import { GlJournalEntryModel } from '../models/gl-journal-entry.model';
import { CollectionHandler } from '../../../core/models/collection-handler.model';
import { SettingsModel } from '../../settings/models';

@Injectable({
  providedIn: 'root'
})
export class GlJournalService {

  constructor(private api: ApiService) { }

  getCollectionHandler(): CollectionHandler<GlJournalEntryModel> {
    return new CollectionHandler(this.api, 'gljournal', GlJournalEntryModel);
  }

  getGlJournalDetails(account: GlAccountModel, options: {from?: string, to?: string} = {}): Observable<GlJournalEntryModel[]> {
    return this.api.get(`gljournal/details/${account._id}` , { params: options }).pipe(
      map((value) => value.data.map(detail => new GlJournalEntryModel().hydrate(detail)))
    );
  }

  getGlJournalEntry(entryId: string): Observable<GlJournalEntryModel> {
    return this.api.get(`gljournal/${entryId}`).pipe(
      map((value) => new GlJournalEntryModel().hydrate(value.data))
    );
  }

  getGlSourceDocs() {
    return this.api.get('gl-sources').pipe(map(value => value.data));
  }

  getStats(filter?: string, search?: string) {
    return this.api.get('gljournal/stats', {params: {f: filter, s: search} }).pipe(map(value => value.data));
  }

  @Cacheable()
  getStatuses() {
    return this.api.get('gljournal/stats' ).pipe(map(value => value.data));
  }

  @Cacheable()
  getGlJournalSettings(): Observable<any> {
    return this.api.get('settings/gljournal').pipe(
      map(response => new SettingsModel().hydrate(response.data))
    );
  }

  create(journalEntry: GlJournalEntryModel) {
    return this.api.post('gljournal', journalEntry).pipe(
      map(value => new GlJournalEntryModel().hydrate(value.data))
    );
  }

  post(journalEntry: GlJournalEntryModel): Observable<GlJournalEntryModel> {
    return this.api.post(`gljournal/${journalEntry._id}`, journalEntry).pipe(
      map(value => new GlJournalEntryModel().hydrate(value.data))
    );
  }

  cancel(jounralEntry: GlJournalEntryModel): Observable<GlJournalEntryModel> {
    return this.api.delete(`gljournal/${jounralEntry._id}`).pipe(
      map(value => new GlJournalEntryModel().hydrate(value.data))
    );
  }
}
