import { Injectable } from '@angular/core';
import { map } from 'rxjs/operators';
import { Observable } from 'rxjs';
import { Cacheable } from 'ts-cacheable';

import { ApiService } from 'src/app/core/services/api.service';
import { CollectionHandler } from 'src/app/core/models/collection-handler.model';
import { TransferModel } from '../models';
import { SettingsModel } from '../../settings/models';


@Injectable({
    providedIn: 'root'
})
export class TransfersService {

    constructor(private api: ApiService) { }

    getCollectionHandler(): CollectionHandler<TransferModel> {
        return new CollectionHandler(this.api, 'transfers', TransferModel);
    }

    getStats(filter?: string, search?: string) {
        return this.api.get('transfers/stats', { params: { f: filter, s: search } }).pipe(
            map(value => value.data)
        );
    }

    @Cacheable()
    getStatuses() {
      return this.api.get('transfers/stats').pipe(map(value => value.data));
    }

    getTransfer(id: string, options: { lock?: string } = {}) {
        return this.api.get(`transfers/${id}`, { params: options }).pipe(
            map((value) => new TransferModel().hydrate(value.data))
        );
    }

    create(transfer: TransferModel) {
      return this.api.post('transfers', transfer).pipe(
        map(value => new TransferModel().hydrate(value.data))
      );
    }

    update(transfer: TransferModel): Observable<TransferModel> {
      return this.api.put(`transfers/${transfer._id}`, transfer.extract()).pipe(
        map(value => new TransferModel().hydrate(value.data))
      );
    }

    post(transfer: TransferModel): Observable<TransferModel> {
      return this.api.post(`transfers/${transfer._id}/post`, transfer).pipe(
        map(value => new TransferModel().hydrate(value.data))
      );
    }

    cancel(transfer: TransferModel) {
      return this.api.delete(`transfers/${transfer._id}`);
    }

    @Cacheable()
    getTransferSettings(): Observable<any> {
      return this.api.get('settings/transfers').pipe(
        map(response => new SettingsModel().hydrate(response.data))
      );
    }
}
