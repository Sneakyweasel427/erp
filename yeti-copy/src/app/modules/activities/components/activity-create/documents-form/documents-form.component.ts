import { Component, Input } from '@angular/core';
import { UntypedFormGroup } from '@angular/forms';

@Component({
  selector: 'app-activity-documents-form',
  templateUrl: './documents-form.component.html'
})
export class ActivityDocumentsFormComponent {

  @Input() formGroup: UntypedFormGroup;

  constructor() { }

}
