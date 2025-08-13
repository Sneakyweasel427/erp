import { Component, Input, OnInit } from '@angular/core';

import { ItemModel } from '../../models';
import { ItemsService } from '../../services';

@Component({
  selector: 'app-item-status-icon',
  templateUrl: './item-status-icon.component.html'
})
export class ItemStatusIconComponent implements OnInit {

  @Input() item: ItemModel;

  statuses: Observable<any>;

  constructor(private itemsService: ItemsService) { }

  ngOnInit(): void {
    this.statuses = this.itemsService.getStatuses();
  }

}
