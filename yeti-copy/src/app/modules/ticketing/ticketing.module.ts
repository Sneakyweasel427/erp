import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Routes, RouterModule } from '@angular/router';

const routes: Routes = [
  {
    path: '',
    redirectTo: 'board',
    pathMatch: 'full'
  },
  {
    path: 'board',
    loadChildren: () => import('./pages/board-view/board-view.module').then(m => m.BoardViewModule)
  },
  {
    path: 'details/:id',
    loadChildren: () => import('./pages/ticket-details/ticket-details.module').then(m => m.TicketDetailsModule)
  },
  {
    path: 'search/:value',
    loadChildren: () => import('./pages/search-results/search-results.module').then(m => m.SearchResultsModule)
  }
];

@NgModule({
  declarations: [],
  imports: [
    CommonModule,
    RouterModule.forChild(routes)
  ],
  exports: [RouterModule]
})
export class TicketingModule { }
