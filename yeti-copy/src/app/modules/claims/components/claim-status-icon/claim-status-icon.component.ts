import { Component, Input, OnInit } from '@angular/core';

import { ClaimModel } from '../../models/claim.model';

@Component({
  selector: 'app-claim-status-icon',
  templateUrl: './claim-status-icon.component.html'
})
export class ClaimStatusIconComponent implements OnInit {

  @Input() claim: ClaimModel;

  constructor() { }

  ngOnInit(): void { }

}
