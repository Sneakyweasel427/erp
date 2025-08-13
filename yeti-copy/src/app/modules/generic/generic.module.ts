import { NgModule } from '@angular/core';
import { PageNotFoundComponent } from './pages/page-not-found/page-not-found.component';
import { CommonModule } from '@angular/common';

import { MaterialModule } from '../../shared/material.module';

@NgModule({
  declarations: [
    PageNotFoundComponent
  ],
  imports: [
    MaterialModule,
    CommonModule
  ]
})
export class GenericModule { }
