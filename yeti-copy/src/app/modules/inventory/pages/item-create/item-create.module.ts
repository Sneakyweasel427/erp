import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Routes, RouterModule } from '@angular/router';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';

// components
import { InventoryComponentsModule } from '../../components/components.module';
import { PageItemCreateComponent } from './item-create.component';

// services
import { ItemFormsService } from '../../forms/item-forms.service';
import { VendorsService } from '../../../vendors/services/vendors.service';

// modules
import { MaterialModule } from '../../../../shared/material.module';
import { SharedModule } from '../../../../shared/shared.module';
import { LoadingSkeletonComponent } from './loading-skeleton/loading-skeleton.component';
import { InventoryFormsModule } from '../../forms/forms.module';


const routes: Routes = [
  {
    path: '',
    component: PageItemCreateComponent
  }
];

@NgModule({
  declarations: [
    PageItemCreateComponent,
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
export class ItemCreateModule { }
