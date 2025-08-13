import { Injectable } from '@angular/core';
import { Cacheable } from 'ts-cacheable';
import { of } from 'rxjs';

import { CustomersService } from 'src/app/modules/customers/services';
import { LeadsService } from 'src/app/modules/leads/services/leads.service';
import { ItemsService } from 'src/app/modules/inventory/services';
import { OrdersService, ProjectsService } from 'src/app/modules/sales/services';
import { ReceivablesService, ReceiptsService, CreditsService } from 'src/app/modules/receivables/services';
import { Reference } from '../models/ticket.model';
import { CollectionHandler } from 'src/app/core/models/collection-handler.model';

@Injectable({
  providedIn: 'root'
})
export class ReferencesService {

  constructor(private customersService: CustomersService, private receiptsService: ReceiptsService, private creditsService: CreditsService, private projectsService: ProjectsService,
              private leadsService: LeadsService, private itemsService: ItemsService, private ordersService: OrdersService, private receivablesService: ReceivablesService) { }

  @Cacheable()
  getRefDocument(reference: Reference): Observable<any> {
    switch (reference.type) {
        case 'customers':
          return this.customersService.getCustomer(reference.id);
        case 'leads':
          return this.leadsService.getLead(reference.id);
        case 'items':
          return this.itemsService.getItem(reference.id);
        case 'orders':
          return this.ordersService.getOrder(reference.id);
        case 'invoices':
          return this.receivablesService.getInvoice(reference.id);
        case 'receipts':
          return this.receiptsService.getReceipt(reference.id);
        case 'credits':
          return this.creditsService.getCredit(reference.id);
        case 'projects':
          return this.projectsService.getProject(reference.id);
        default:
          return of(null);
    }
  }

  searchRefDocuments(reference: any): CollectionHandler<any>  {
    switch (reference.type) {
        case 'customers':
          return this.customersService.getCollectionHandler();
        case 'leads':
          return this.leadsService.getCollectionHandler();
        case 'items':
          return this.itemsService.getCollectionHandler();
        case 'orders':
          return this.ordersService.getCollectionHandler();
        case 'invoices':
          return this.receivablesService.getCollectionHandler();
        case 'receipts':
          return this.receiptsService.getCollectionHandler();
        case 'credits':
          return this.creditsService.getCollectionHandler();
        case 'projects':
          return this.projectsService.getCollectionHandler();
        default:
          return null;
    }
  }
}
