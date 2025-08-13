import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Routes } from '@angular/router';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';

import { MaterialModule } from '../../../../shared/material.module';
import { SharedModule } from '../../../../shared/shared.module';
import { ComponentDetailsComponent } from './component-details.component';
import { ComponentInfoComponent } from './component-info/component-info.component';
import { InventoryComponentsModule } from '../../components/components.module';
import { ActivityComponentsModule } from '../../../activities/components/components.module';
import { SalesComponentsModule } from '../../../sales/components/components.module';
import { InventoryFormsModule } from '../../forms/forms.module';
import { ItemDetailsService } from '../item-details/item-details.service';
import { ItemFormsService } from '../../forms/item-forms.service';
import { ComponentLoadingSkeletonComponent } from './component-info/component-loading-skeleton/component-loading-skeleton.component';
import { ComponentEditBasicInfoComponent } from './component-info/component-edit-basic-info/component-edit-basic-info.component';
import { ComponentEditPurchasingComponent } from './component-info/component-edit-purchasing/component-edit-purchasing.component';
import { ComponentEditVendorComponent } from './component-info/component-edit-vendor/component-edit-vendor.component';
import { ComponentEditRoyaltiesComponent } from './component-info/component-edit-royalties/component-edit-royalties.component';
import { ComponentEditCustomAttributesComponent } from './component-info/component-edit-custom-attributes/component-edit-custom-attributes.component';
import { ComponentEditConstraintComponent } from './component-info/component-edit-constraint/component-edit-constraint.component';
import { ComponentAddConstraintComponent } from './component-info/component-add-constraint/component-add-constraint.component';
import { ComponentDocumentsActivitiesComponent } from './component-documents-activities/component-documents-activities.component';
import { ComponentAssetsComponent } from './component-assets/component-assets.component';

const routes: Routes = [
  {
    path: '',
    component: ComponentDetailsComponent,
    children: [
      {
        path: '',
        pathMatch: 'full',
        redirectTo: 'info'
      },
      {
        path: 'info',
        component: ComponentInfoComponent
      },
      {
        path: 'documents-and-activities',
        component: ComponentDocumentsActivitiesComponent
      },
      // {
      //   path: 'sales-history',
      //   component: ItemSalesHistoryComponent
      // },
      // {
      //   path: 'open-orders',
      //   component: ItemOpenOrdersComponent
      // },
      // {
      //   path: 'item-transactions',
      //   component: ItemTransactionsComponent
      // },
      {
        path: 'assets',
        component: ComponentAssetsComponent
      }
    ]
  }
];

@NgModule({
  declarations: [
    ComponentDetailsComponent,
    ComponentInfoComponent,
    ComponentDocumentsActivitiesComponent,
    ComponentAssetsComponent,
    ComponentLoadingSkeletonComponent,
    ComponentEditBasicInfoComponent,
    ComponentEditPurchasingComponent,
    ComponentEditVendorComponent,
    ComponentEditRoyaltiesComponent,
    ComponentEditCustomAttributesComponent,
    ComponentEditConstraintComponent,
    ComponentAddConstraintComponent
  ],
  imports: [
    CommonModule,
    RouterModule.forChild(routes),
    FormsModule,
    ReactiveFormsModule,
    MaterialModule,
    SharedModule,
    InventoryComponentsModule,
    ActivityComponentsModule,
    SalesComponentsModule,
    InventoryFormsModule
  ],
  providers: [
    ItemDetailsService,
    ItemFormsService
  ]
})
export class ComponentDetailsModule { }
