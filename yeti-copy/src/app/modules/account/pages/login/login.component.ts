import { Component, OnInit } from '@angular/core';
import { Validators, UntypedFormBuilder, UntypedFormGroup } from '@angular/forms';
import { MatIconRegistry } from '@angular/material/icon';
import { DomSanitizer } from '@angular/platform-browser';
import { Router, ActivatedRoute } from '@angular/router';
import { lastValueFrom } from 'rxjs';

import { AccountService } from '../../services/account.service';
import { LoginService, LoginThemeInterface } from './login.service';

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.scss']
})
export class PageLoginComponent implements OnInit {

  loginForm: UntypedFormGroup;
  loading: boolean;
  invalidCredentials: boolean;
  loginSetup: LoginThemeInterface;
  currentDate = new Date();
  hidePassword = true;

  constructor(private accountService: AccountService, private formBuilder: UntypedFormBuilder, private router: Router, private loginThemeService: LoginService,
              private route: ActivatedRoute, private matIconRegistry: MatIconRegistry, private domSanitizer: DomSanitizer) { }

  ngOnInit() {
    this.matIconRegistry.addSvgIcon('erpLogo', this.domSanitizer.bypassSecurityTrustResourceUrl('../assets/img/icons/erp_logo.svg'));
    this.loginSetup = this.loginThemeService.getRandomTheme();

    this.loginForm = this.formBuilder.group({
      email: ['', Validators.compose([Validators.required, Validators.email])],
      password: ['', Validators.required]
    });
  }

  onSubmit() {
    if (!this.loginForm.valid) { return; }

    this.loading = true;
    this.invalidCredentials = false;

    lastValueFrom(this.accountService.login(this.loginForm.value.email, this.loginForm.value.password)).then(() => {
      this.accountService.rememberLogin();
      this.redirectAfterLogin();
    }).catch(error => {
      if (error.status === 401) {
        this.loading = false;
        this.invalidCredentials = true;
      }
    });
  }

  private redirectAfterLogin() {
    let returnUrl = this.route.snapshot.queryParamMap.get('return');
    if (!returnUrl) {
      returnUrl = 'dashboard';
    }
    this.router.navigateByUrl(returnUrl);
    this.loading = false;
  }
}
