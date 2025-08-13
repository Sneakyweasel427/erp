import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Routes } from '@angular/router';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';

import { MaterialModule } from '../../../../shared/material.module';
import { SharedModule } from '../../../../shared/shared.module';

import { PageClaimCreateComponent } from './claim-create.component';
import { LoadingSkeletonComponent } from './loading-skeleton/loading-skeleton.component';
import { ClaimFormsModule } from '../../forms/forms.module';

const routes: Routes = [
  {
    path: '',
    component: PageClaimCreateComponent
  }
];

@NgModule({
  declarations: [
    PageClaimCreateComponent,
    LoadingSkeletonComponent
  ],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    MaterialModule,
    SharedModule,
    RouterModule.forChild(routes),
    ClaimFormsModule
  ],
  providers: []
})
export class ClaimCreateModule { }
