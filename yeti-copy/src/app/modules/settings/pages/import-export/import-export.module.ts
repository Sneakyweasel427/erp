import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Routes } from '@angular/router';
import { ReactiveFormsModule } from '@angular/forms';

import { ImportExportComponent } from './import-export.component';
import { MaterialModule } from '../../../../shared/material.module';
import { ImportComponent } from './import/import.component';
import { SharedModule } from '../../../../shared/shared.module';

const routes: Routes = [
  {
    path: '',
    component: ImportExportComponent
  }
];

@NgModule({
  declarations: [
    ImportExportComponent,
    ImportComponent
  ],
  imports: [
    CommonModule,
    MaterialModule,
    SharedModule,
    RouterModule.forChild(routes),
    ReactiveFormsModule
  ]
})
export class ImportExportModule { }
