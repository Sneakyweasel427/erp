import { EventEmitter, Injectable } from '@angular/core';
import { tap, map, switchMap } from 'rxjs/operators';
import { from, lastValueFrom } from 'rxjs';

import { ApiService } from 'src/app/core/services/api.service';
import { Account } from '../models/account.model';
import { AuthService } from 'src/app/core/services/auth.service';

@Injectable({
  providedIn: 'root'
})
export class AccountService {

  private eventLogout: EventEmitter<void> = new EventEmitter();
  onLogout: Observable<void> = this.eventLogout.asObservable();

  private currentAccount: Account;

  constructor(private api: ApiService, private authService: AuthService) { }

  tryAutoLogin() {
    const session = JSON.parse(sessionStorage.getItem('auth'));
    const local = JSON.parse(localStorage.getItem('auth'));
    const auth = session ? session : local;

    if (auth) {
      this.authService.setAuthenticationDetails(auth.accessToken, auth.refreshToken, auth.tokenType, auth.expiresAt);
      return Promise.all([
        this.updateAccountDetails(),
        this.authService.loadPermissions()
      ]).catch(() => null);
    } else {
      return Promise.resolve();
    }
  }

  login(email: string, password: string) {
    return this.authService.authenticate(email, password).pipe(
      tap(() => {
        sessionStorage.setItem('auth', JSON.stringify(this.authService.getAuthenticationDetails()));
      }),
      map((identity: any) => {
        this.currentAccount = new Account().hydrate(identity);
        return this.currentAccount;
      }),
      switchMap(() => from(this.authService.loadPermissions())),
      map(() => this.currentAccount)
    );
  }

  rememberLogin() {
    localStorage.setItem('auth', JSON.stringify(this.authService.getAuthenticationDetails()));
  }

  logout() {
    sessionStorage.clear();
    localStorage.clear();

    this.authService.clearAll();
    this.currentAccount = null;
    this.eventLogout.emit();
  }

  getCurrentAccount(): Account | null {
    return this.currentAccount;
  }

  requestPasswordReset(email: string) {
    return this.api.post('auth/reset', { email });
  }

  updateAccountDetails(): Promise<Account> {
    return this.authService.getIdentity().pipe(
        map((identity: any) => new Account().hydrate(identity)),
        tap((account: Account) => this.currentAccount = account)
      ).toPromise();
  }

  getApplicationData() {
    return this.getCurrentAccount().appData;
  }

  saveApplicationData(appData: Account['appData']) {
    return lastValueFrom(this.api.put(`users/${this.currentAccount._id}/application/userData`, appData));
  }
}
