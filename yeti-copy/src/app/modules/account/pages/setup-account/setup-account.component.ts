import { Component, OnInit } from '@angular/core';
import { UntypedFormBuilder, Validators } from '@angular/forms';
import { MatIconRegistry } from '@angular/material/icon';
import { MatSnackBar } from '@angular/material/snack-bar';
import { DomSanitizer } from '@angular/platform-browser';
import { ActivatedRoute, Router } from '@angular/router';

import { MustMatch } from 'src/app/core/helpers/custom-validators';
import { UserModel } from 'src/app/modules/settings/models';
import { UsersService } from 'src/app/modules/settings/services';
import { Country } from 'src/app/shared/interfaces';
import { SharedValidators } from 'src/app/shared/shared.validators';

@Component({
  selector: 'app-setup-account',
  templateUrl: './setup-account.component.html',
  styleUrls: ['./setup-account.component.scss']
})
export class SetupAccountComponent implements OnInit {

  loading = true;
  saving = false;
  invalid = false;
  hidePass1 = true;
  hidePass2 = true;
  showPasswordHints = false;
  passwordStrength = 0;

  formGroup: FormGroup;
  currentDate = new Date();

  constructor(private formBuilder: UntypedFormBuilder, private matIconRegistry: MatIconRegistry, private domSanitizer: DomSanitizer,
              private sharedValidators: SharedValidators, private usersService: UsersService, private route: ActivatedRoute,
              private snackBar: MatSnackBar, private router: Router) { }

  ngOnInit(): void {
    this.loading = true;
    this.matIconRegistry.addSvgIcon('erpLogo', this.domSanitizer.bypassSecurityTrustResourceUrl('../assets/img/icons/erp_logo.svg'));

    this.formGroup = this.formBuilder.group({
      name: ['', Validators.required],
      phone: ['', [Validators.required, this.sharedValidators.phoneNumber()]],
      password: ['', [Validators.required, Validators.pattern(/^(?=\D*\d)(?=[^a-z]*[a-z])(?=[^A-Z]*[A-Z]).{8,30}$/), Validators.minLength(6)]],
      confirmPassword: ['', Validators.required],
      terms: [false, [Validators.required, Validators.requiredTrue]]
    }, { validator: MustMatch('password', 'confirmPassword') });

    this.usersService.getUserWithSetupKey(this.route.snapshot.parent.params.key).toPromise().then((user: UserModel) => {
      this.formGroup.patchValue(user);
    }).catch(e => this.invalid = true)
      .finally(() => this.loading = false);
  }

  onStrengthChange(value: number) {
    setTimeout(() => this.passwordStrength = value);
  }

  onSubmit() {
    this.formGroup.markAllAsTouched();
    if (this.formGroup.invalid) { return; }

    this.saving = true;

    this.usersService.setupUser(this.route.snapshot.parent.params.key, this.formGroup.value).toPromise().then(() => {
      this.router.navigate(['account', 'login']);
    }).catch(e => {
      this.snackBar.open('There was an error. Please try again.', null, { duration: 7000, panelClass: ['bg-danger', 'text-white'] });
    }).finally(() => this.saving = false);
  }

  onCountryChange(country: Country){
    this.formGroup.get('phone')?.setValidators([Validators.required, this.sharedValidators.phoneNumber(country.iso2)]);
    this.formGroup.get('phone')?.updateValueAndValidity();
  }

}
