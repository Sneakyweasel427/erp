import { RouterModule, Routes } from '@angular/router';
import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MaterialModule } from '../../../../shared/material.module';

import { SharedModule } from '../../../../shared/shared.module';
import { PayablesFormsModule } from '../../forms/forms.module';
import { PageCreditApCreateComponent } from './creditap-create.component';
import { CreditApCreateLoadingSkeletonComponent } from './loading-skeleton/creditap-create-loading-skeleton.component';
import { CreditsApFormsService } from '../../forms/creditsap-forms.service';

const routes: Routes = [
  {
    path: '',
    component: PageCreditApCreateComponent
  }
];

@NgModule({
  declarations: [
    CreditApCreateLoadingSkeletonComponent,
    PageCreditApCreateComponent
  ],
    imports: [
        CommonModule,
        FormsModule,
        ReactiveFormsModule,
        RouterModule.forChild(routes),
        MaterialModule,
        SharedModule,
        PayablesFormsModule,
    ],
  providers: [CreditsApFormsService]
})
export class CreditApCreateModule { }
