import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Routes } from '@angular/router';
import { ReactiveFormsModule } from '@angular/forms';

import { GlJournalCreateComponent } from './gl-journal-create.component';
import { SharedModule } from '../../../../shared/shared.module';
import { MaterialModule } from '../../../../shared/material.module';
import { GlJournalCreateLoadingSkeletonComponent } from './loading-skeleton/loading-skeleton.component';
import { GlFormsModule } from '../../forms/gl-forms.module';

const routes: Routes = [
  {
    path: '',
    component: GlJournalCreateComponent
  }
];

@NgModule({
  declarations: [
    GlJournalCreateComponent,
    GlJournalCreateLoadingSkeletonComponent,
  ],
  imports: [
    CommonModule,
    RouterModule.forChild(routes),
    SharedModule,
    MaterialModule,
    GlFormsModule,
    ReactiveFormsModule
  ]
})
export class GlJournalCreateModule { }
