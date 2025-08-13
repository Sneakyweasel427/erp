import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Routes } from '@angular/router';

import { SharedModule } from '../../../../shared/shared.module';
import { MaterialModule } from '../../../../shared/material.module';

import { DeferredDownloadComponent } from './deferred-download.component';
import { PrintComponentsModule } from '../../components/components.module';

const routes: Routes = [
  {
    path: '',
    component: DeferredDownloadComponent
  },
];

@NgModule({
  declarations: [
    DeferredDownloadComponent
  ],
  imports: [
    CommonModule,
    RouterModule.forChild(routes),
    SharedModule,
    MaterialModule,
    PrintComponentsModule
  ]
})
export class DeferredDownloadModule { }
