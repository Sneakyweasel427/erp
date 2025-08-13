import { Injectable } from '@angular/core';
import { Cacheable } from 'ts-cacheable';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

import { CollectionHandler } from 'src/app/core/models/collection-handler.model';
import { ApiService } from 'src/app/core/services';
import { CommissionPlanModel } from '../models/commission-plan.model';

@Injectable({
  providedIn: 'root'
})
export class CommissionPlansService {

  constructor(private api: ApiService) { }

  getCollectionHandler(): CollectionHandler<CommissionPlanModel> {
    return new CollectionHandler(this.api, 'commission-plans', CommissionPlanModel);
  }

  @Cacheable()
  getCommissionPlans(): Observable<CommissionPlanModel[]> {
    return this.api.get('commission-plans?page_size=999').pipe(
      map((value) => value.data.map(commissionPlan => new CommissionPlanModel().hydrate(commissionPlan)).sort((a, b) => a.description.localeCompare(b.description))
    ));
  }
}
