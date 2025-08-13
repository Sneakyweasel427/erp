import { Injectable } from '@angular/core';
import { map } from 'rxjs/operators';
import { Observable } from 'rxjs';
import { Cacheable } from 'ts-cacheable';

import { CollectionHandler } from 'src/app/core/models/collection-handler.model';
import { ApiService } from 'src/app/core/services/api.service';
import { SalesTerritoryModel } from '../models/sales-territory.model';

@Injectable({
  providedIn: 'root'
})
export class SalesTerritoriesService {

  constructor(private api: ApiService) { }

  getCollectionHandler(): CollectionHandler<SalesTerritoryModel> {
    return new CollectionHandler(this.api, 'sales-territories', SalesTerritoryModel);
  }

  getStats(filter?: string, search?: string) {
    return this.api.get('sales-territories/stats', { params: { f: filter, s: search } }).pipe(
      map(value => value.data)
    );
  }

  @Cacheable()
  getStatuses() {
    return this.api.get('sales-territories/stats').pipe(
      map(value => value.data)
    );
  }

  getSalesTerritory(id: string, options: { lock?: string } = {}) {
    return this.api.get(`sales-territories/${id}`, { params: options }).pipe(
      map(response => new SalesTerritoryModel().hydrate(response.data))
    );
  }

  updateSalesTerritory(salesterritory: SalesTerritoryModel): Observable<SalesTerritoryModel> {
    return this.api.put(`sales-territories/${salesterritory._id}`, salesterritory).pipe(
      map(response => new SalesTerritoryModel().hydrate(response.data))
    );
  }

  deleteSalesTerritory(id: string) {
    return this.api.delete(`sales-territories/${id}`);
  }

  createSalesTerritory(salesterritory: SalesTerritoryModel) {
    return this.api.post('sales-territories', salesterritory.extract()).pipe(
      map((response) => new SalesTerritoryModel().hydrate(response.data))
    );
  }
}
