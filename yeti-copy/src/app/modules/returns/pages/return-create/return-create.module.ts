import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { RouterModule, Routes } from '@angular/router';

import { MaterialModule } from '../../../../shared/material.module';
import { SharedModule } from '../../../../shared/shared.module';
import { RmaFormsModule } from '../../forms/forms.module';

import { PageRmaCreateComponent } from './return-create.component';
import { LoadingSkeletonComponent } from './loading-skeleton/loading-skeleton.component';
import { ReceivablesComponentsModule } from '../../../receivables/components/components.module';

const routes: Routes = [
  {
    path: '',
    component: PageRmaCreateComponent
  }
];

@NgModule({
  declarations: [
    PageRmaCreateComponent,
    LoadingSkeletonComponent
  ],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    MaterialModule,
    SharedModule,
    RouterModule.forChild(routes),
    RmaFormsModule,
    ReceivablesComponentsModule
  ]
})
export class ReturnCreateModule { }
