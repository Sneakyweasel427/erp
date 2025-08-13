import { Component, OnInit, Input, Output, EventEmitter } from '@angular/core';

import { Reference } from '../../../models/ticket.model';

interface ExtendedReference extends Reference {
  __document: any;
}

@Component({
  selector: 'app-ticket-ref-item',
  templateUrl: './reference-item.component.html',
  styleUrls: ['./reference-item.component.scss']
})
export class ReferenceItemComponent implements OnInit {

  @Input() reference: ExtendedReference;

  @Output() remove = new EventEmitter<void>();

  constructor() { }

  ngOnInit(): void { }
}
