import { Component, OnInit } from '@angular/core';
import { UntypedFormBuilder, Validators } from '@angular/forms';
import { MatIconRegistry } from '@angular/material/icon';
import { MatSnackBar } from '@angular/material/snack-bar';
import { DomSanitizer } from '@angular/platform-browser';
import { Router } from '@angular/router';

import { AccountService } from '../../services/account.service';

@Component({
  selector: 'app-reset-password',
  templateUrl: './reset-password.component.html',
  styleUrls: ['./reset-password.component.scss']
})
export class ResetPasswordComponent implements OnInit {

  resetForm: FormGroup;
  loading: boolean;
  currentDate = new Date();

  constructor(private matIconRegistry: MatIconRegistry, private domSanitizer: DomSanitizer, private formBuilder: UntypedFormBuilder,
              private router: Router, private accountService: AccountService, private snackBar: MatSnackBar) { }

  ngOnInit(): void {
    this.matIconRegistry.addSvgIcon('erpLogo', this.domSanitizer.bypassSecurityTrustResourceUrl('../assets/img/icons/erp_logo.svg'));

    this.resetForm = this.formBuilder.group({
      email: ['', Validators.compose([Validators.required, Validators.email])]
    });
  }

  onSubmit(){
    this.resetForm.markAllAsTouched();
    if (this.resetForm.invalid) { return; }

    this.loading = true;

    this.accountService.requestPasswordReset(this.resetForm.value.email).toPromise().then(() => {
      this.router.navigate(['account', 'update-password']);
    }).catch(e => {
      this.snackBar.open('There was an error. Please try again later.', null, { duration: 7000, panelClass: ['bg-danger', 'text-white'] });
    }).finally(() => this.loading = false);
  }

}
