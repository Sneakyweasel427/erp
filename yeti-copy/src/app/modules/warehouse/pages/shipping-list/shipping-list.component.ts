import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';

import { CollectionSearchControl } from '../../../../shared/components/collection/collection.component';
import { LayoutService } from '../../../../layout/layout.service';

@Component({
  selector: 'app-shipping-list',
  templateUrl: './shipping-list.component.html',
  styleUrls: ['./shipping-list.component.scss']
})
export class WarehouseShippingListComponent implements OnInit {

  searchComponent: CollectionSearchControl;

  constructor(private layoutService: LayoutService, private router: Router, private route: ActivatedRoute) { }

  ngOnInit() {
    this.layoutService.setPageDetails({
      searchInput: {
        placeholder: `Search for Shipments`
      }
    });
    this.searchComponent = this.layoutService.searchComponent;
  }

  updatePageTitle() {
    if (this.route.snapshot.queryParamMap.has('search')) {
      this.layoutService.setPageTitle(`Your search results for: '${ this.route.snapshot.queryParamMap.get('search')}'`);
    } else {
      this.layoutService.setPageTitle(`Shipping`);
    }
  }

}
