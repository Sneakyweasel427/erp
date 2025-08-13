import { Injectable } from '@angular/core';
import { map } from 'rxjs/operators';
import { Cacheable } from 'ts-cacheable';

import { CollectionHandler } from '../../../core/models/collection-handler.model';
import { ApiService } from '../../../core/services';
import { SettingsModel } from '../../settings/models';
import { BatchModel } from '../models/batch.model';

@Injectable({
  providedIn: 'root'
})
export class BatchesService {

  constructor(private api: ApiService) { }

  getCollectionHandler(): CollectionHandler<BatchModel> {
    return new CollectionHandler(this.api, 'production-batch', BatchModel);
  }

  getBatch(id: string, options: { lock?: string } = {}) {
    return this.api.get(`production-batch/${id}`, {params: options}).pipe(
      map((value) => new BatchModel().hydrate(value.data))
    );
  }

  getStats(filter?: string, search?: string) {
    return this.api.get('production-batch/stats', { params: { f: filter, s: search } }).pipe(map(value => value.data));
  }
  
  updateBatchStatus(batchId: string, status: string): Observable<BatchModel> {
    return this.api.put(`production-batch/${batchId}/status/${status}`).pipe(
      map((value) => new BatchModel().hydrate(value.data))
    );
  }

  @Cacheable()
  getStatuses() {
    return this.api.get('production-batch/stats').pipe(map(value => value.data));
  }

  @Cacheable()
  getSettings() {
    return this.api.get('settings/production-batch').pipe(
      map(response => new SettingsModel().hydrate(response.data))
    );
  }
  
}
