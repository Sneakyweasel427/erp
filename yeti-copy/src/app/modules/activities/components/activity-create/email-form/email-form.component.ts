import { Component, Input, OnInit } from '@angular/core';
import { UntypedFormGroup } from '@angular/forms';

import { AccountService } from 'src/app/modules/account/services/account.service';
import { ActivitiesService } from 'src/app/modules/activities/services/activities.service';

@Component({
  selector: 'app-activity-email-form',
  templateUrl: './email-form.component.html'
})
export class ActivityEmailFormComponent implements OnInit {

  @Input() formGroup: UntypedFormGroup;
  @Input() fullscreen: boolean;
  @Input() customerId: string;

  _quillConfig =  {
    toolbar: [
      ['bold', 'italic', 'underline', 'strike'],
      [{ list: 'ordered'}, { list: 'bullet' }],
      [{ indent: '-1'}, { indent: '+1' }],
      [{ size: ['small', false, 'large', 'huge'] }],
      [{ color: [] }, { background: [] }],
      [{ align: [] }],
      ['link', 'image', 'video']
    ]
  };

  set showCc(value: boolean) {
    this._showCc = value;
    if (!value) { this.formGroup.get('cc').setValue([]); }
  }
  get showCc(): boolean {
    return this._showCc;
  }
  _showCc = false;

  aliasEmails: string[] = [];
  suggestedEmailsTo: string[] = [];
  suggestedEmailsCc: string[] = [];

  constructor(private accountService: AccountService, private activitiesService: ActivitiesService) { }

  ngOnInit() {
    this.aliasEmails = this.accountService.getCurrentAccount().alias;
  }

  updateSuggestedEmailsTo(partial: string) {
    if (partial.length >= 2) {
      this.activitiesService.getEmailSuggestions(partial, this.customerId).toPromise().then(response => {
        this.suggestedEmailsTo = response.map(el => el.email);
      });
    } else {
      this.suggestedEmailsTo = [];
    }
  }

  updateSuggestedEmailsCc(partial: string) {
    if (partial.length >= 2) {
      this.activitiesService.getEmailSuggestions(partial).toPromise().then(response => {
        this.suggestedEmailsCc = response.map(el => el.email);
      });
    } else {
      this.suggestedEmailsCc = [];
    }
  }
}
