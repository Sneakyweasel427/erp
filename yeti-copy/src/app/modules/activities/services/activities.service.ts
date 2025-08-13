import { Injectable } from '@angular/core';
import { map } from 'rxjs/operators';

import { ApiService } from 'src/app/core/services';
import { ActivityModel } from '../models/activity.model';
import { ActivityTypeModel } from '../models/activity-type.model';
import { ActivityTopicModel } from '../models/activity-topic.model';
import { CollectionHandler } from 'src/app/core/models/collection-handler.model';

@Injectable({
  providedIn: 'root'
})
export class ActivitiesService {

  constructor(private api: ApiService) { }

  getCollectionHandler(): CollectionHandler<ActivityModel> {
    return new CollectionHandler(this.api, 'activities', ActivityModel);
  }

  getAll(filter: string): Observable<ActivityModel[]> {
    return this.api.get(`activities?page_size=999&f=${filter}`).pipe(
      map((value) => value.data.map(activity => new ActivityModel().hydrate(activity)))
    );
  }

  getActivityTypes(): Observable<ActivityTypeModel[]> {
    return this.api.get('activity-types').pipe(
      map((value) => value.data.map(activityType => new ActivityTypeModel().hydrate(activityType)))
    );
  }

  getActivityTopics(): Observable<ActivityTopicModel[]> {
    return this.api.get('activity-topics').pipe(
      map((value) => value.data.map(activityTopic => new ActivityTopicModel().hydrate(activityTopic)))
    );
  }

  create(activity: ActivityModel) {
    const payload = activity.extract();

    return this.api.post('activities', payload).pipe(
      map((value) => new ActivityModel().hydrate(value.data))
    );
  }

  update(activity: ActivityModel): Observable<ActivityModel> {
    return this.api.put(`activities/${activity._id}`, activity).pipe(
      map(value => new ActivityModel().hydrate(value.data))
    );
  }

  toggleSpamStatus(activity: ActivityModel): Observable<ActivityModel> {
    return this.api.put(`activities/${activity._id}/toggleSpam`, {}).pipe(
      map(value => new ActivityModel().hydrate(value.data))
    );
  }

  blockEmail(email, reason) {
    return this.api.post(`email/block`, { email, reason });
  }

  allowEmail(email, reason) {
    return this.api.post(`email/allow`, { email, reason });
  }

  markActivityAsSeen(activity: ActivityModel){
    return this.api.put(`activities/${activity._id}/seen`, {}).pipe(
      map(value => new ActivityModel().hydrate(value.data))
    );
  }

  markActivityAsUnseen(activity: ActivityModel){
    return this.api.put(`activities/${activity._id}/unseen`, {}).pipe(
      map(value => new ActivityModel().hydrate(value.data))
    );
  }

  remove(activityId: string) {
    return this.api.delete(`activities/${activityId}`);
  }

  getEmailSuggestions(partial: string, customerId?: string) {
    return this.api.get(`suggest/email`, { params: { s: partial, cid: customerId } }).pipe(
      map(response => response.data)
    );
  }
}
