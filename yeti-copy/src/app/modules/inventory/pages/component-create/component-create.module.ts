import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Routes } from '@angular/router';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';

import { PageComponentCreateComponent } from './component-create.component';
import { MaterialModule } from '../../../../shared/material.module';
import { SharedModule } from '../../../../shared/shared.module';
import { InventoryComponentsModule } from '../../components/components.module';
import { InventoryFormsModule } from '../../forms/forms.module';
import { ItemFormsService } from '../../forms/item-forms.service';
import { VendorsService } from '../../../vendors/services';
import { LoadingSkeletonComponent } from './loading-skeleton/loading-skeleton.component';

const routes: Routes = [
  {
    path: '',
    component: PageComponentCreateComponent
  }
];

@NgModule({
  declarations: [
    PageComponentCreateComponent,
    LoadingSkeletonComponent
  ],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    RouterModule.forChild(routes),
    MaterialModule,
    SharedModule,
    InventoryComponentsModule,
    InventoryFormsModule
  ],
  providers: [
    ItemFormsService,
    VendorsService
  ]
})
export class ComponentCreateModule { }
