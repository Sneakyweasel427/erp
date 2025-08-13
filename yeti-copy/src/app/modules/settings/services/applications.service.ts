import { Injectable } from '@angular/core';
import { map } from 'rxjs/operators';

import { ApiService } from '../../../core/services';
import { ApplicationModel } from '../models/application.model';

@Injectable({
  providedIn: 'root'
})
export class ApplicationsService {

  constructor( private api: ApiService ) { }

  getApplications() {
    return this.api.get('applications').pipe(
      map( response => response.data.map((application) => new ApplicationModel().hydrate(application)))
    );
  }
}
