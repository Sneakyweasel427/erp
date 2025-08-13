import { Injectable } from '@angular/core';
import { map } from 'rxjs/operators';

import { Cacheable } from 'ts-cacheable';

import { ApiService } from 'src/app/core/services/api.service';
import { CollectionHandler } from 'src/app/core/models/collection-handler.model';
import { AdjustmentModel } from '../models';
import { SettingsModel } from '../../settings/models';

@Injectable({
    providedIn: 'root'
})
export class AdjustmentsService {

    constructor(private api: ApiService) { }

    getCollectionHandler(): CollectionHandler<AdjustmentModel> {
        return new CollectionHandler(this.api, 'inventory-adjustments', AdjustmentModel);
    }

    getStats(filter?: string, search?: string) {
        return this.api.get('inventory-adjustments/stats', { params: { f: filter, s: search } }).pipe(map(value => value.data));
    }

    @Cacheable()
    getStatuses() {
      return this.api.get('inventory-adjustments/stats' ).pipe(map(value => value.data));
    }

    getAdjustment(id: string, options: { lock?: string } = {}) {
      return this.api.get(`inventory-adjustments/${id}`, {params: options}).pipe(
        map((value) => new AdjustmentModel().hydrate(value.data))
      );
    }

    create(adjustment: AdjustmentModel) {
      return this.api.post('inventory-adjustments', adjustment).pipe(
        map(value => new AdjustmentModel().hydrate(value.data))
      );
    }

    update(adjustment: AdjustmentModel): Observable<AdjustmentModel> {
      return this.api.put(`inventory-adjustments/${adjustment._id}`, adjustment.extract()).pipe(
        map(value => new AdjustmentModel().hydrate(value.data))
      );
    }

    post(adjustment: AdjustmentModel): Observable<AdjustmentModel> {
      return this.api.post(`inventory-adjustments/${adjustment._id}/post`, adjustment).pipe(
        map(value => new AdjustmentModel().hydrate(value.data))
      );
    }

    cancel(adjustment: AdjustmentModel) {
      return this.api.delete(`inventory-adjustments/${adjustment._id}`);
    }

    @Cacheable()
    getAdjustmentsSettings() {
      return this.api.get('settings/inventory-adjustments').pipe(
        map(response => new SettingsModel().hydrate(response.data))
      );
    }
}
