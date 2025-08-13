import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { GlJournalListComponent} from './gl-journal.component';
import {RouterModule, Routes} from '@angular/router';
import {SharedModule} from '../../../../shared/shared.module';
import {MaterialModule} from '../../../../shared/material.module';
import {GLComponentsModule} from '../../components/components.module';

const routes: Routes = [
  {
    path: '',
    component: GlJournalListComponent
  }
];

@NgModule({
  declarations: [
    GlJournalListComponent
  ],
  imports: [
    CommonModule,
    RouterModule.forChild(routes),
    SharedModule,
    MaterialModule,
    GLComponentsModule
  ],
  exports: [
    GlJournalListComponent
  ]
})
export class GlJournalListModule { }
