import { Component, Input, OnInit } from '@angular/core';

import { ExemptionCertificateModel } from '../../models/exemption-certificate.model';
import { ExemptionCertificatesService } from '../../services/exemption-certificates.service';

@Component({
  selector: 'app-exemption-status-icon',
  templateUrl: './exemption-status-icon.component.html'
})
export class ExemptionStatusIconComponent implements OnInit {

  @Input() exemption: ExemptionCertificateModel;

  statuses: Observable<any>;

  constructor(private exemptionsService: ExemptionCertificatesService) { }

  ngOnInit(): void {
    this.statuses = this.exemptionsService.getStatuses();
  }

}
