import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { AuthService } from 'src/app/core/services/auth.service';

import { CollectionSearchControl } from 'src/app/shared/components/collection/collection.component';
import { LayoutService } from '../../../../layout/layout.service';

@Component({
  selector: 'app-orders-page',
  templateUrl: './orders.component.html',
  styleUrls: ['./orders.component.scss']
})
export class OrdersPageComponent implements OnInit {

  searchComponent: CollectionSearchControl;

  constructor(private layoutService: LayoutService, private router: Router, private route: ActivatedRoute, private authService: AuthService) { }

  ngOnInit() {
    this.layoutService.setPageDetails({
      createButton: this.authService.isAllowed('orders.methods.create') ? { label: 'New Order', callback: () => this.router.navigate(['/', 'sales', 'orders', 'create']) } : null,
      searchInput: {
        placeholder: 'Search for orders'
      }
    });
    
    this.searchComponent = this.layoutService.searchComponent;
  }

  updatePageTitle() {
    if (this.route.snapshot.queryParamMap.has('search')) {
      this.layoutService.setPageTitle(`Your search results for: '${ this.route.snapshot.queryParamMap.get('search') }'`);
    } else {
      this.layoutService.setPageTitle('Orders & Quotes');
    }
  }
}
