import { Injectable } from '@angular/core';
import { map } from 'rxjs/operators';

import { ApiService } from '../../../core/services';
import { CollectionHandler } from '../../../core/models/collection-handler.model';
import { ReportModel } from '../models/report.model';

@Injectable({
  providedIn: 'root'
})
export class ReportsService {

  constructor(private api: ApiService) { }

  getCollectionHandler(): CollectionHandler<ReportModel> {
    return new CollectionHandler(this.api, 'reports', ReportModel);
  }

  getReport(id: string) {
    return this.api.get(`reports/${id}`).pipe(
      map((value) => new ReportModel().hydrate(value.data))
    );
  }

  runReport(report: string, params?: string) {
    if (params) {
      return this.api.get('reports/' + report + '/run?' + params );
    } else {
      return this.api.get(`reports/${report}/run` );
    }

  }
}
