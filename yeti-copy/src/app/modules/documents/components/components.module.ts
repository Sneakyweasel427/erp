import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';

import { MaterialModule } from '../../../shared/material.module';
import { SharedModule } from 'src/app/shared/shared.module';

import { DocumentsListComponent } from './documents-list/documents-list.component';

@NgModule({
  declarations: [
    DocumentsListComponent
  ],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    MaterialModule,
    SharedModule
  ],
  exports: [
    DocumentsListComponent
  ]
})
export class DocumentsComponentsModule { }
