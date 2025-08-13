import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Routes, RouterModule } from '@angular/router';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';

// modules
import { MaterialModule } from 'src/app/shared/material.module';
import { SharedModule } from 'src/app/shared/shared.module';
import { InventoryComponentsModule } from '../../components/components.module';
import { ActivityComponentsModule } from 'src/app/modules/activities/components/components.module';
import { SalesComponentsModule } from 'src/app/modules/sales/components/components.module';
import { InventoryFormsModule } from '../../forms/forms.module';

// components
import { ItemDetailsComponent } from './item-details.component';
import { ItemInfoComponent } from './item-info/item-info.component';
import { ItemDocumentsActivitiesComponent } from './item-documents-activities/item-documents-activities.component';
import { ItemSalesHistoryComponent } from './item-sales-history/item-sales-history.component';
import { ItemTransactionsComponent } from './item-transactions/item-transactions.component';
import { ItemEditBasicInfoComponent } from './item-info/item-edit-basic-info/item-edit-basic-info.component';
import { ItemEditPricingComponent } from './item-info/item-edit-pricing/item-edit-pricing.component';
import { ItemEditVendorComponent } from './item-info/item-edit-vendor/item-edit-vendor.component';
import { ItemEditRoyaltiesComponent } from './item-info/item-edit-royalties/item-edit-royalties.component';
import { ItemEditCustomAttributesComponent } from './item-info/item-edit-custom-attributes/item-edit-custom-attributes.components';
import { ItemLoadingSkeletonComponent } from './item-info/item-loading-skeleton/item-loading-skeleton.component';
import { ItemEditEcommSettingsComponent } from './item-info/item-edit-ecomm-settings/item-edit-ecomm-settings.component';
import { ItemEditPurchasingComponent } from './item-info/item-edit-purchasing/item-edit-purchasing.component';
import { ItemAssetsComponent } from './item-assets/item-assets.component';
import { ItemOpenOrdersComponent } from './item-open-orders/item-open-orders.component';

// services
import { ItemDetailsService } from './item-details.service';
import { ItemFormsService } from '../../forms/item-forms.service';

const routes: Routes = [
  {
    path: '',
    component: ItemDetailsComponent,
    children: [
      {
        path: '',
        pathMatch: 'full',
        redirectTo: 'info'
      },
      {
        path: 'info',
        component: ItemInfoComponent
      },
      {
        path: 'documents-and-activities',
        component: ItemDocumentsActivitiesComponent
      },
      {
        path: 'sales-history',
        component: ItemSalesHistoryComponent
      },
      {
        path: 'open-orders',
        component: ItemOpenOrdersComponent
      },
      {
        path: 'item-transactions',
        component: ItemTransactionsComponent
      },
      {
        path: 'assets',
        component: ItemAssetsComponent
      }
    ]
  }
];

@NgModule({
  declarations: [
    ItemDetailsComponent,
    ItemInfoComponent,
    ItemDocumentsActivitiesComponent,
    ItemSalesHistoryComponent,
    ItemTransactionsComponent,
    ItemEditBasicInfoComponent,
    ItemEditPricingComponent,
    ItemEditVendorComponent,
    ItemEditRoyaltiesComponent,
    ItemEditCustomAttributesComponent,
    ItemEditEcommSettingsComponent,
    ItemEditPurchasingComponent,
    ItemLoadingSkeletonComponent,
    ItemOpenOrdersComponent,
    ItemAssetsComponent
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
export class ItemDetailsModule { }
