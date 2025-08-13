import { Component, OnInit } from '@angular/core';
import { tap } from 'rxjs/operators';
import { forkJoin } from 'rxjs';

import { LayoutService } from 'src/app/layout/layout.service';
import { DashboardService } from '../../services/dashboard.service';


@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.scss']
})
export class PageDashboardComponent implements OnInit {

  dashboardComponents;
  breakpoint: number;
  pageReady: boolean;

  constructor(private layoutService: LayoutService, private dashboardService: DashboardService) { }

  ngOnInit() {
    forkJoin([
      this.dashboardService.getDashboardData().pipe(tap((dashboardData) => this.dashboardComponents = dashboardData))
    ]).toPromise().then(() => {
      this.breakpoint = (window.innerWidth <= 1100) ? 4 : 6;
      this.pageReady = true;
    });

    this.layoutService.setPageDetails({
      pageTitle: 'Today on Global Views'
    });
  }

  onResize(event) {
    this.breakpoint = (event.target.innerWidth <= 1100) ? 4 : 6;
  }

}
