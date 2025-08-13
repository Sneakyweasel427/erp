import { Injectable } from '@angular/core';
import { Cacheable } from 'ts-cacheable';
import { map } from 'rxjs/operators';
import { Observable } from 'rxjs';

import { ApiService } from 'src/app/core/services/api.service';
import { CollectionHandler } from 'src/app/core/models/collection-handler.model';
import { SaleRepModel } from '../models';

@Injectable({
  providedIn: 'root'
})
export class SalesRepsService {

  constructor(private api: ApiService) { }

  getCollectionHandler(): CollectionHandler<SaleRepModel> {
    return new CollectionHandler(this.api, 'sales-reps', SaleRepModel);
  }

  @Cacheable()
  getSalesReps(): Observable<SaleRepModel[]> {
    return this.api.get('sales-reps?page_size=999').pipe(
        map((response) => response.data.map(saleRep => new SaleRepModel().hydrate(saleRep)).sort((a, b) => a._id.localeCompare(b._id))
    ));
  }

  getSalesRep(id: string) {
    return this.api.get(`sales-reps/${id}`).pipe(
      map((response) => new SaleRepModel().hydrate(response.data)));
  }

  getSalesRepByTeritory(group:any, country:any, state:any, zip:any){
    return this.api.get('sales-territories/match', { params: { group: group, country: country, state:state, zip:zip } }).pipe(
      map((response) => new SaleRepModel().hydrate(response.data)));

  }
}
