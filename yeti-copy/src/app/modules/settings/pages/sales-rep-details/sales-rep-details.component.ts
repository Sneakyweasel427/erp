import { Component, OnDestroy, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { lastValueFrom } from 'rxjs';

import { SalesRepModel } from '../../models/sales-rep.model';
import { SalesRepsService } from '../../services/sales-reps.service';
import { SalesRepDetailsService } from './sales-rep-details.service';
import { LayoutService } from 'src/app/layout/layout.service';

@Component({
  selector: 'app-sales-rep-details',
  templateUrl: './sales-rep-details.component.html'
})
export class SalesRepDetailsComponent implements OnInit, OnDestroy {

  navLinks = [
    {
      label: 'Details',
      path: './info'
    },
    {
      label: 'Territories',
      path: './territories'
    }
  ];

  notFound: boolean;

  constructor(private route: ActivatedRoute, private router: Router, private salesRepsService: SalesRepsService, private pageService: SalesRepDetailsService, private layoutService: LayoutService) { }

  ngOnInit() {
    this.layoutService.setPageDetails({
      pageTitle: [{ label: 'Sales Rep', link: ['/settings/sales-reps'] },  { label: this.route.snapshot.parent.params.id }],
      createButton: { label: 'New Sales Rep', callback: () => this.router.navigate(['/', 'settings', 'sales-reps', 'create']) },
      searchInput: {
        placeholder: 'Search for sales reps',
        onSubmit: ((value: string) => { if (!!value) { this.router.navigate(['/', 'settings', 'sales-reps'], { queryParams: { search: value } }); } }).bind(this)
      }
    });

    lastValueFrom(this.salesRepsService.getSalesRep(this.route.snapshot.parent.params.id)).then((salesRep: SalesRepModel) => {
      this.pageService.salesRepDetails.next(salesRep);
    }).catch(e => {
      if (e instanceof HttpErrorResponse && e.status === 404) {
        this.notFound = true;
      }
    });
  }

  ngOnDestroy() {
    this.pageService.salesRepDetails.next(null);
  }

}
