import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AccountsListComponent } from './gl-accounts.component';
import {RouterModule, Routes} from '@angular/router';
import {SharedModule} from '../../../../shared/shared.module';
import {MaterialModule} from '../../../../shared/material.module';
import {GLComponentsModule} from '../../components/components.module';

const routes: Routes = [
  {
    path: '',
    component: AccountsListComponent
  }
];

@NgModule({
  declarations: [
    AccountsListComponent
  ],
  imports: [
    CommonModule,
    RouterModule.forChild(routes),
    SharedModule,
    MaterialModule,
    GLComponentsModule
  ],
  exports: [
    AccountsListComponent
  ]
})
export class AccountsListModule { }
