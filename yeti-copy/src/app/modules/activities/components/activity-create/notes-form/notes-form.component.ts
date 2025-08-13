import { Component, Input } from '@angular/core';
import { UntypedFormGroup } from '@angular/forms';

@Component({
  selector: 'app-activity-notes-form',
  templateUrl: './notes-form.component.html'
})
export class ActivityNotesFormComponent {

  @Input() formGroup: UntypedFormGroup;

  constructor() { }

}
