import { Component, OnDestroy, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';

import { LayoutService } from 'src/app/layout/layout.service';
import { AuthService } from 'src/app/core/services/auth.service';
import { RequisitionsService } from '../../services/requisitions.service';
import { RequisitionDetailsService } from './requisition-details.service';
import { RequisitionModel } from '../../models/requisition.model';

@Component({
  selector: 'app-requisition-details-page',
  templateUrl: './requisition-details.component.html',
  styleUrls: ['./requisition-details.component.scss']
})
export class RequisitionDetailsComponent implements OnInit, OnDestroy {

  navLinks: any[] = [
    {
      label: 'Info',
      path: './info'
    }
  ];

  notFound: boolean;

  constructor(private router: Router, private route: ActivatedRoute, private requisitionService: RequisitionsService,
              private pageService: RequisitionDetailsService, private layoutService: LayoutService,
              private authService: AuthService) { }

  ngOnInit() {
    this.layoutService.setPageDetails({
      pageTitle: [{ label: 'Requisition', link: ['/requisitions'] },  { label: this.route.snapshot.parent.params.id }],
      createButton: this.authService.isAllowed('requisitions.methods.create') ? { label: 'New Requisition', callback: () => this.router.navigate(['/', 'purchasing', 'requisitions', 'create']) } : null,
      searchInput: {
        placeholder: 'Search for requisitions',
        onSubmit: ((value: string) => { if (!!value) { this.router.navigate(['/', 'purchasing', 'requisitions', 'list'], { queryParams: { search: value } }); } }).bind(this)
      }
    });

    this.requisitionService.getRequisition(this.route.snapshot.parent.params.id).toPromise().then((requisition: RequisitionModel) => {
      this.pageService.requisitionDetails.next(requisition);
    }).catch(e => {
      if (e instanceof HttpErrorResponse && e.status === 404) {
        this.notFound = true;
      }
    });
  }

  ngOnDestroy() {
    this.pageService.requisitionDetails.next(null);
  }
}
