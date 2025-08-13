import { Component, Input, OnInit } from '@angular/core';

import { Account } from '../../models/account.model';

@Component({
  selector: 'app-profile-image',
  templateUrl: './profile-image.component.html',
  styleUrls: ['./profile-image.component.scss']
})
export class ProfileImageComponent implements OnInit {

  @Input() account?: Account; // NOT IMPLEMENTED
  @Input() name?: string = '';

  get initials() {
    const name = this.account?.name ? this.account?.name : this.name;
    return name.split(" ").slice(0, 2).map((n)=>n[0]).join('');
  }

  constructor() { }

  ngOnInit(): void { }

}
