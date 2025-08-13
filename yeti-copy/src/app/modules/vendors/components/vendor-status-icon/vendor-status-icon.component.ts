import { Component, Input, OnInit } from '@angular/core';

import { VendorModel } from '../../models';
import { VendorsService } from '../../services';

@Component({
  selector: 'app-vendor-status-icon',
  templateUrl: './vendor-status-icon.component.html'
})
export class VendorStatusIconComponent implements OnInit {

  @Input() vendor: VendorModel;

  statuses: Observable<any>;

  constructor(private vendorsService: VendorsService) {
    this.statuses = this.vendorsService.getStatuses();
  }

  ngOnInit(): void { }

}
