import { Injectable } from '@angular/core';
import { map } from 'rxjs/operators';

import { ApiService } from '../../../core/services';
import { RoleModel } from '../models/role.model';

@Injectable({
  providedIn: 'root'
})
export class RolesService {

  constructor(private api: ApiService) { }

  getRoles() {
    return this.api.get('roles').pipe(
      map(response => response.data.map((role) => new RoleModel().hydrate(role)))
    );
  }
}
