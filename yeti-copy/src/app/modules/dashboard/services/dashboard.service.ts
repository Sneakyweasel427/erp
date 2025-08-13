import { Injectable } from '@angular/core';
import { map } from 'rxjs/operators';
import { Observable } from 'rxjs';

import { DashboardModel } from '../models/dashboard.model';
import { ApiService } from '../../../core/services';

@Injectable({
  providedIn: 'root'
})
export class DashboardService {
  constructor(private api: ApiService) {
  }

  getDashboardData(): Observable<DashboardModel[]> {
    return this.api.get('dashboards').pipe(map((value) => value.data.map(activityType => new DashboardModel().hydrate(activityType))));
  }
}
