import { Component, OnInit } from '@angular/core';
import { MatIconRegistry } from '@angular/material/icon';
import { MatSnackBar } from '@angular/material/snack-bar';
import { DomSanitizer } from '@angular/platform-browser';
import { ActivatedRoute } from '@angular/router';

import { SsFormsService } from '../../forms/forms.service';
import { SelfServiceModel } from '../../models/self-service.model';
import { SsService } from '../../services/self-service.service';

@Component({
  selector: 'app-self-service-forms-page',
  templateUrl: './request.component.html',
  styleUrls: ['./request.component.scss']
})
export class SelfServiceRequestComponent implements OnInit {

  step: string;
  randomLoginBg: string;
  loading: boolean;
  currentDate = new Date();
  serviceModel: SelfServiceModel;

  identificationForm: FormGroup;
  requestedForm: FormGroup;

  constructor(private ssService: SsService, private ssForms: SsFormsService, private route: ActivatedRoute, private domSanitizer: DomSanitizer,
              private matIconRegistry: MatIconRegistry, private snackBar: MatSnackBar) { }

  ngOnInit() {
    this.step = 'VALIDATION';
    this.randomLoginBg = ['loginBg7', 'loginBg8', 'loginBg7'][Math.floor(Math.random() * 3)];

    this.identificationForm = this.ssForms.getIdentificationForm();
    this.identificationForm.patchValue({ id: this.route.snapshot.queryParams.id });

    this.matIconRegistry.addSvgIcon('erpLogo', this.domSanitizer.bypassSecurityTrustResourceUrl('../assets/img/icons/erp_logo.svg'));
  }

  getSelfService() {
    if (this.identificationForm.invalid) {
      this.identificationForm.markAllAsTouched();
      return;
    }

    this.loading = true;

    this.ssService.getSelfService(this.identificationForm.value.id, this.identificationForm.value.code).toPromise()
      .then((response: SelfServiceModel) => {
        this.serviceModel = response;
        this.requestedForm = this.ssForms.getSelfServiceFormByType(this.serviceModel.type, this.serviceModel.formValues);
        this.step = 'FORM_DETAILS';
      }).catch(res => {
        const errorMessage = res.error?.message ? res.error.message : 'There was an error';
        this.snackBar.open(errorMessage, null, { duration: 3000, panelClass: ['bg-accent-600', 'text-white'] });
      }).finally(() => {
        this.loading = false;
      });
  }

  saveFormValues() {
    if (this.requestedForm.invalid) {
      this.requestedForm.markAllAsTouched();
      return;
    }

    this.loading = true;
    this.ssService.submitValues(this.identificationForm.value.id, this.identificationForm.value.code, this.requestedForm.value).toPromise()
      .then(() => {
        this.step = 'SUCCESS';
      }).catch(res => {
        const errorMessage = res.error?.message ? res.error.message : 'There was an error';
        this.snackBar.open(errorMessage, null, { duration: 3000, panelClass: ['bg-accent-600', 'text-white'] });
      }).finally(() => {
        this.loading = false;
      });
  }
}
