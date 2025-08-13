import { Component, Input, OnInit } from '@angular/core';

@Component({
  selector: 'app-selfservice-identification-form',
  templateUrl: './identification-form.component.html'
})
export class IdentificationFormComponent implements OnInit {

  @Input() formGroup: FormGroup;

  showId: boolean;

  constructor() { }

  ngOnInit() {
    this.showId = !this.formGroup.value.id;
  }
}
