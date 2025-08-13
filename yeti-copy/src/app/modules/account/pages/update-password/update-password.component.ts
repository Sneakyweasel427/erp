import { Component, OnInit } from '@angular/core';
import { UntypedFormBuilder, Validators } from '@angular/forms';
import { MatIconRegistry } from '@angular/material/icon';
import { MatSnackBar } from '@angular/material/snack-bar';
import { DomSanitizer } from '@angular/platform-browser';
import { ActivatedRoute, Router } from '@angular/router';

import { MustMatch } from 'src/app/core/helpers/custom-validators';
import { UsersService } from 'src/app/modules/settings/services';

@Component({
  selector: 'app-update-password',
  templateUrl: './update-password.component.html',
  styleUrls: ['./update-password.component.scss']
})
export class UpdatePasswordComponent implements OnInit {

  loading = false;
  hidePass1 = true;
  hidePass2 = true;
  passwordStrength = 0;

  formGroup: FormGroup;
  currentDate = new Date();

  constructor(private formBuilder: UntypedFormBuilder, private matIconRegistry: MatIconRegistry, private domSanitizer: DomSanitizer,
              private usersService: UsersService, private route: ActivatedRoute, private router: Router, private snackBar: MatSnackBar) { }

  ngOnInit(): void {
    this.matIconRegistry.addSvgIcon('erpLogo', this.domSanitizer.bypassSecurityTrustResourceUrl('../assets/img/icons/erp_logo.svg'));

    this.formGroup = this.formBuilder.group({
      resetKey: ['', [Validators.required]],
      password: ['', [Validators.required, Validators.pattern(/^(?=\D*\d)(?=[^a-z]*[a-z])(?=[^A-Z]*[A-Z]).{8,30}$/), Validators.minLength(6)]],
      confirmPassword: ['', Validators.required],
      logout: [false]
    }, { validator: MustMatch('password', 'confirmPassword') });

    if (this.route.snapshot.queryParamMap.has('code')) {
      this.formGroup.controls.resetKey.setValue(this.route.snapshot.queryParamMap.get('code'));
      this.formGroup.controls.resetKey.markAsTouched();
    }
  }

  onStrengthChange(value: number) {
    setTimeout(() => this.passwordStrength = value);
  }

  onSubmit(){
    this.formGroup.markAllAsTouched();
    if (this.formGroup.invalid) { return; }

    this.loading = true;

    this.usersService.updatePassword(this.formGroup.value).toPromise().then(() => {
      this.router.navigate(['account', 'login']);
    }).catch(e => {
      this.snackBar.open('There was an error. Please try again.', null, { duration: 7000, panelClass: ['bg-danger', 'text-white'] });
    }).finally(() => this.loading = false);
  }
}
