import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';

import { ItemsService } from '../../../services/items.service';
import { CollectionHandler } from 'src/app/core/models/collection-handler.model';
import { ItemHistoryModel } from '../../../models/item-history.model';

@Component({
  selector: 'app-item-transactions',
  templateUrl: './item-transactions.component.html',
  styleUrls: ['./item-transactions.component.scss']
})
export class ItemTransactionsComponent implements OnInit {

  collection: CollectionHandler<ItemHistoryModel>;
  displayedColumns: string[];
  // pagination: Pagination;
  // configTable: Config;

  constructor(private route: ActivatedRoute, private itemsService: ItemsService) { }

  ngOnInit() {
    const itemId = this.route.snapshot.parent.params.id;

    this.collection = this.itemsService.getHistory(itemId);
    this.displayedColumns = ['docno', 'doctype', 'clientno', 'date', 'location', 'qty', 'qtyoh', 'uom'];
    // this.configTable = { search: true, bindUrlParams: true };
    // this.pagination = { pageSizeOptions: [10, 30, 50, 100] };
  }

  getDocumentNumber(history: ItemHistoryModel): string {
    if (history.type === 'RECEIPT') {
      return history.document;
    }
    return history.docid;
  }

  getDocumentUrl(history: ItemHistoryModel): string[] {
    const url = ['/'];

    switch (history.type) {
      case 'INVOICE':
        url.push('receivables', 'invoices', history.docid);
        break;
      case 'CREDIT':
        url.push('receivables', 'credits', history.docid);
        break;
      case 'RECEIPT':
        url.push('purchasing', 'purchase-receipts', history.docid);
        break;
      case 'TRANSFER':
        url.push('inventory', 'transfers', history.docid);
        break;
      case 'ADJUSTMENT':
        url.push('inventory', 'adjustments', history.docid);
        break;
      default:
        url.shift();
    }

    return url;
  }

  getReferenceUrl(history: ItemHistoryModel): string[] {
    const url = ['/'];

    switch (history.type) {
      case 'INVOICE':
      case 'CREDIT':
        url.push('customers', 'customers', history.reference);
        break;
      case 'RECEIPT':
      case 'TRANSFER':
      case 'ADJUSTMENT':
        url.push('vendors', 'vendors', history.reference);
        break;
      default:
        url.shift();
    }

    return url;
  }

  prettifyDocumentType(history: ItemHistoryModel): string {
    let type: string;

    switch (history.type) {
      case 'INVOICE': type = 'Invoice'; break;
      case 'CREDIT': type = 'Credit'; break;
      case 'RECEIPT': type = 'PO Receipt'; break;
      case 'TRANSFER': type = 'Transfer' + (history.qty < 0 ? ' from' : ' to'); break;
      case 'ADJUSTMENT': type = 'Adjustment'; break;
      default: type = '';
    }

    return type;
  }
}
