import { Injectable } from '@angular/core';
import { map } from 'rxjs/operators';
import { Observable } from 'rxjs';
import { Cacheable } from 'ts-cacheable';

import { CollectionHandler } from 'src/app/core/models/collection-handler.model';
import { ApiService } from 'src/app/core/services/api.service';
import { SalesRepModel } from '../models/sales-rep.model';

@Injectable({
  providedIn: 'root'
})
export class SalesRepsService {

  constructor(private api: ApiService) { }

  getCollectionHandler(): CollectionHandler<SalesRepModel> {
    return new CollectionHandler(this.api, 'sales-reps', SalesRepModel);
  }

  @Cacheable()
  getAllSalesReps(): Observable<SalesRepModel[]> {
    return this.api.get('sales-reps?page_size=999').pipe(
      map((response) => response.data.map(salesRep => new SalesRepModel().hydrate(salesRep)).sort((a, b) => a._id.localeCompare(b._id))
    ));
  }

  getStats(filter?: string, search?: string) {
    return this.api.get('sales-reps/stats', { params: { f: filter, s: search } }).pipe(
      map(value => value.data)
    );
  }

  @Cacheable()
  getStatuses() {
    return this.api.get('sales-reps/stats').pipe(
      map(value => value.data)
    );
  }

  getSalesRep(id: string, options: { lock?: string } = {}) {
    return this.api.get(`sales-reps/${id}`, { params: options }).pipe(
      map(response => new SalesRepModel().hydrate(response.data))
    );
  }

  updateSalesRep(salesRep: SalesRepModel): Observable<SalesRepModel> {
    return this.api.put(`sales-reps/${salesRep._id}`, salesRep).pipe(
      map(response => new SalesRepModel().hydrate(response.data))
    );
  }

  deleteSalesRep(id: string) {
    return this.api.delete(`sales-reps/${id}`);
  }

  createSalesRep(salesRep: SalesRepModel) {
    return this.api.post('sales-reps', salesRep.extract()).pipe(
      map((response) => new SalesRepModel().hydrate(response.data))
    );
  }
}
