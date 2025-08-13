import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';

import { LayoutService } from '../../../../layout/layout.service';

@Component({
  selector: 'app-page-reports',
  templateUrl: './reports.component.html',
  styleUrls: ['./reports.component.scss']
})
export class PageReportsComponent implements OnInit {

  modules: string[] | undefined;

  constructor(private route: ActivatedRoute, private layoutService: LayoutService) { }

  ngOnInit() {
    if (this.route.snapshot.queryParams.m) {
      this.modules = this.route.snapshot.queryParams.m.split(',');
    }
    this.setPageTitle();
  }

  private setPageTitle() {
    if (this.modules) {
      if (this.modules.length === 1) {
        let m = this.modules[0].charAt(0).toUpperCase() + this.modules[0].slice(1);
        if (m.charAt(m.length - 1) === 's') { m = m.slice(0, -1); }
        this.layoutService.setPageDetails({ pageTitle: m + ' Reports' });
      } else if (this.modules.length > 1) {
        this.layoutService.setPageDetails({ pageTitle: ' Reports for: ' + this.modules.map(module => module.charAt(0).toUpperCase() + module.slice(1)).join(', ') });
      }
    } else {
      this.layoutService.setPageDetails({ pageTitle: 'Reports' });
    }
  }
}
