import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Routes, RouterModule } from '@angular/router';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';

import { SharedModule } from 'src/app/shared/shared.module';
import { MaterialModule } from 'src/app/shared/material.module';
import { TicketingComponentsModule } from '../../components/components.module';
import { AccountComponentsModule } from 'src/app/modules/account/components/components.module';

import { BoardViewComponent } from './board-view.component';
import { TicketCardComponent } from './ticket-card/ticket-card.component';
import { TicketAssignUsersComponent } from './ticket-assign-users/ticket-assign-users.component';

const routes: Routes = [
  {
    path: '',
    component: BoardViewComponent
  }
];

@NgModule({
  declarations: [
    BoardViewComponent,
    TicketCardComponent,
    TicketAssignUsersComponent
  ],
  imports: [
    CommonModule,
    RouterModule.forChild(routes),
    SharedModule,
    MaterialModule,
    FormsModule,
    ReactiveFormsModule,
    AccountComponentsModule,
    TicketingComponentsModule
  ]
})
export class BoardViewModule { }
