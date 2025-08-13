import { coerceBooleanProperty } from '@angular/cdk/coercion';
import { Component, Inject, OnDestroy, OnInit } from '@angular/core';
import { UntypedFormBuilder, Validators } from '@angular/forms';
import { MatDialog, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { MatSelectChange } from '@angular/material/select';
import { MatSnackBar } from '@angular/material/snack-bar';
import { forkJoin, merge, Subscription, throwError } from 'rxjs';
import { catchError, tap } from 'rxjs/operators';
import { AccountService } from 'src/app/modules/account/services/account.service';

import { DialogComponent } from 'src/app/shared/components/dialog/dialog.component';
import { ActivityTopicModel } from '../../models/activity-topic.model';
import { ActivityTypeModel } from '../../models/activity-type.model';
import { ActivityModel } from '../../models/activity.model';
import { ActivitiesService } from '../../services/activities.service';
import { DialogData } from './dialog.interface';

@Component({
  selector: 'app-activity-create',
  templateUrl: './activity-create.component.html',
  styleUrls: ['./activity-create.component.scss']
})
export class ActivityCreateComponent implements OnInit, OnDestroy {

  set fullscreen(value: boolean) {
    this._fullscreen = coerceBooleanProperty(value);

    if (this._fullscreen) {
      this.dialogRef.removePanelClass('dialog-size-medium');
      this.dialogRef.addPanelClass('dialog-size-large');
    } else {
      this.dialogRef.addPanelClass('dialog-size-medium');
      this.dialogRef.removePanelClass('dialog-size-large');
    }
  }
  get fullscreen(): boolean {
    return this._fullscreen;
  }
  private _fullscreen = false;

  /* Used to show and hide loading skeleton */
  ready = false;

  /* Used to indicate an inner state when saving is in progress */
  saving = false;

  /* Indicate if the form fields were changed. */
  changed = false;

  /* Boolean value to show or hide the advanced settings */
  showAdvancedControls = false;

  /* Message to be shown under the header if there is an error on saving */
  error: string = null;

  activity: ActivityModel;
  topics: ActivityTopicModel[];
  types: ActivityTypeModel[];
  form: FormGroup;
  customerId: string;

  /* Subscription used for form values */
  private _valueChangesSubs: Subscription;

  constructor(@Inject(MAT_DIALOG_DATA) public dialogData: DialogData, public dialogRef: MatDialogRef<ActivityCreateComponent>, private fb: UntypedFormBuilder,
              private activitiesService: ActivitiesService, private snackBar: MatSnackBar, private matDialog: MatDialog, private accountService: AccountService) { }

  ngOnInit(): void {
    this.dialogRef.disableClose = true;
    this.fullscreen = this.dialogData.fullscreen;
    this.customerId = this.dialogData.customerId;
    this.activity = this.dialogData.activity || new ActivityModel();

    this._loadDependencies().toPromise().then(() => {
      this._prepareForm();
      this._patchFormValue();
      this._watchFormChanges();
      this.ready = true;
    }).catch(_ => null);
  }

  ngOnDestroy(): void {
    this._valueChangesSubs.unsubscribe();
  }

  private _loadDependencies() {
    return forkJoin([
      this.activitiesService.getActivityTopics().pipe(tap(topics => this.topics = topics)),
      this.activitiesService.getActivityTypes().pipe(tap(types => this.types = types))
    ]).pipe(
      catchError(_ => {
        setTimeout(() => {
          this.dialogRef.close();
          this.snackBar.open('Failed to load resources.', '', { duration: 3000, panelClass: ['bg-danger', 'text-white'] });
        });

        return throwError('Failed to load resources.');
      })
    );
  }

  private _prepareForm() {
    this.form = this.fb.group({
      from: [''],
      to: [[]],
      cc: [[]],
      subject: [''],
      body: [''],
      documents: [[]],
      // advanced settings
      privacy: ['public', Validators.required],
      topic: ['', Validators.required],
      __topic: ['', Validators.required],
      __subtopic: ['']
    });
  }

  private _patchFormValue() {
    setTimeout(() => {
      this.form.patchValue(this.activity, { emitEvent: false });

      /** Find topic and subtopic to set correct values */

      const topic = this.topics.find(t => t._id === this.activity.topic);
      if (topic) {
        if (topic.parent) {
          const parent = this.topics.find(t => t._id === topic.parent);
          this.form.get('__topic').setValue(parent._id, { emitEvent: false });
          this.form.get('__subtopic').setValue(this.activity.topic, { emitEvent: false });
        } else {
          this.form.get('__topic').setValue(this.activity.topic, { emitEvent: false });
        }
      }
    });
  }

  private _watchFormChanges() {
    setTimeout(() => {
      this._valueChangesSubs = merge(
        this.form.get('subject').valueChanges,
        this.form.get('body').valueChanges,
        this.form.get('documents').valueChanges
      ).pipe(
        tap(() => this.changed = true),
        tap(() => {
          if (this.dialogData.onChanges) {
            this.activity.hydrate(this.form.value);
            this.dialogData.onChanges(this.activity);
          }
        })
      ).subscribe();
    }, 1000);
  }

  expandDialog() {
    this.fullscreen = true;
  }

  condenseDialog() {
    this.fullscreen = false;
  }

  minimizeDialog() {
    this.activity.hydrate(this.form.value);
    this.dialogData.onMinimize(this.activity);
  }

  deleteDraft() {
    this.activity.hydrate(this.form.value);
    this.dialogData.onDelete(this.activity);
  }

  closeDialog(): void {
    if (this.changed) {
      this.matDialog.open(DialogComponent, {
        width: '450px',
        data: {
          header: 'Are you sure you want to close?',
          content: 'You have some unsaved changes and by leaving this form you will lose all your changes.',
          buttons: [
            { text: 'Cancel', cssClass: 'bg-primary-400', role: 'cancel' },
            { text: 'Close', color: 'accent', handler: () => this.dialogRef.close() }
          ]
        }
      });
    } else {
      this.dialogRef.close();
    }
  }

  setActivityType(type: string): void {
    this.activity.type = type;
    if (type === 'EMAIL') {
      this.form.get('from').setValidators([Validators.required]);
      this.form.get('to').setValidators([Validators.required]);
      this.form.get('body').setValue(`<br/><br/>${this.accountService.getCurrentAccount().signature || ''}`, { emitEvent: false, onlySelf: true });
    }
  }

  createActivity(): void {
  
   this.form.markAllAsTouched();

    if (this.form.invalid) { return; }
  
    this.saving = true;
    this.activity.hydrate(this.form.value);

    if (this.activity._id) {
      this.activitiesService.update(this.activity).toPromise().then((activity: ActivityModel) => {
        this.dialogRef.close(activity);
      }).catch(_ => this.error = 'There was an error updating this activity. Please try again later.')
      .finally(() => this.saving = false);
    } else {
      this.activitiesService.create(this.activity).toPromise().then((activity: ActivityModel) => {
        this.dialogRef.close(activity);
      }).catch(_ => this.error = 'There was an error saving this activity. Please try again later.')
      .finally(() => this.saving = false);
    }
  }

  _onTopicChanged(event: MatSelectChange, resetSubtopic: boolean) {
    this.form.get('topic').setValue(event.value);

    if (resetSubtopic) {
      this.form.get('__subtopic').setValue('');
    }
  }

  _topicsFilter(topic: ActivityTopicModel, parent: string): boolean {
    return topic.parent === '' + parent;
  }

}
