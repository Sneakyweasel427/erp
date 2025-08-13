import { Component, OnDestroy, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { lastValueFrom } from 'rxjs';

import { SalesTerritoryModel } from '../../models/sales-territory.model';
import { SalesTerritoriesService } from '../../services/sales-territories.service';
import { SalesTerritoryDetailsService } from './sales-territory-details.service';
import { LayoutService } from 'src/app/layout/layout.service';

@Component({
  selector: 'app-sales-territory-details',
  templateUrl: './sales-territory-details.component.html'
})
export class SalesTerritoryDetailsComponent implements OnInit, OnDestroy {

  navLinks = [
    {
      label: 'Details',
      path: './info'
    }
  ];

  notFound: boolean;

  constructor(private route: ActivatedRoute, private router: Router, private salesTerritoriesService: SalesTerritoriesService, private pageService: SalesTerritoryDetailsService, private layoutService: LayoutService) { }

  ngOnInit() {
    this.layoutService.setPageDetails({
      pageTitle: [{ label: 'Sales Territory', link: ['/settings/sales-territories'] },  { label: '...' }],
      createButton: { label: 'New Sales Territory', callback: () => this.router.navigate(['/', 'settings', 'sales-territories', 'create']) }
    });

    lastValueFrom(this.salesTerritoriesService.getSalesTerritory(this.route.snapshot.parent.params.id)).then((salesTerritory: SalesTerritoryModel) => {
      this.layoutService.setPageTitle([{ label: 'Sales Territory', link: ['/settings/sales-territories'] },  { label: salesTerritory.description }]);
      this.pageService.salesTerritoryDetails.next(salesTerritory);
    }).catch(e => {
      if (e instanceof HttpErrorResponse && e.status === 404) {
        this.notFound = true;
      }
    });
  }

  ngOnDestroy() {
    this.pageService.salesTerritoryDetails.next(null);
  }

}
