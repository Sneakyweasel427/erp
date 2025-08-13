import { Injectable } from '@angular/core';
import { map } from 'rxjs/operators';
import { Observable } from 'rxjs';
import { Cacheable } from 'ts-cacheable';

import { CollectionHandler } from 'src/app/core/models/collection-handler.model';
import { ApiService } from 'src/app/core/services/api.service';
import { UserModel } from '../models/user.model';
import { SettingsModel } from '../models/settings.model';

interface PasswordChangeInterface {
  resetKey: string;
  password: string;
  confirmPassword: string;
  logout: boolean;
}

interface UserSetupInterface {
  name: string;
  phone: string;
  password: string;
  confirmPassword: string;
  terms: boolean;
}

@Injectable({
  providedIn: 'root'
})
export class UsersService {

  constructor(private api: ApiService) { }

  getCollectionHandler(): CollectionHandler<UserModel> {
    return new CollectionHandler(this.api, 'users', UserModel);
  }

  getStats(filter?: string, search?: string) {
    return this.api.get('users/stats', { params: { f: filter, s: search } }).pipe(
      map(value => value.data)
    );
  }

  @Cacheable()
  getStatuses() {
    return this.api.get('users/stats').pipe(map(value => value.data));
  }

  findUsers() {
    return this.api.get(`users`).pipe(
      map(response => response.data.map(data => new UserModel().hydrate(data)))
    );
  }

  findUserAccounts() {
    return this.api.get(`users/app`).pipe(
      map(response => response.data.map(data => new UserModel().hydrate(data)))
    );
  }

  getUser(id: string, options: { lock?: string } = {}) {
    return this.api.get(`users/${id}`, { params: options }).pipe(
      map(response => new UserModel().hydrate(response.data))
    );
  }

  getUserWithSetupKey(key: string) {
    return this.api.get(`auth/setup/${key}`).pipe(
      map(response => new UserModel().hydrate(response.data))
    );
  }

  setupUser(key: string, data: UserSetupInterface) {
    return this.api.post(`auth/setup/${key}`, data);
  }

  updatePassword(data: PasswordChangeInterface) {
    return this.api.post(`auth/update`, data);
  }

  updateUser(user: UserModel): Observable<UserModel> {
    return this.api.put(`users/${user._id}`, user).pipe(
      map(response => new UserModel().hydrate(response.data))
    );
  }

  getUserSettings(): Observable<SettingsModel> {
    return this.api.get('settings/users').pipe(
      map(response => new SettingsModel().hydrate(response.data))
    );
  }

  deleteUser(userId: string) {
    return this.api.delete(`users/${userId}`);
  }

  createUser(user: UserModel) {
    return this.api.post('users', user.extract()).pipe(
      map((response) => new UserModel().hydrate(response.data))
    );
  }
}
