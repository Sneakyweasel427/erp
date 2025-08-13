import { Injectable } from '@angular/core';
import { map, tap } from 'rxjs/operators';
import isEmpty from 'ramda/src/isEmpty';

import { ApiService } from 'src/app/core/services/api.service';
import { SseService } from 'src/app/core/services/sse.service';
import { TicketModel } from '../models/ticket.model';
import { ActivityModel } from '../../activities/models/activity.model';
import { AccountService } from '../../account/services/account.service';

@Injectable({
  providedIn: 'root'
})
export class TicketsService {

    constructor(private api: ApiService, private sse: SseService, private accountService: AccountService) { }

    private createModel(data) {
        if (isEmpty(data)) { return null; }

        return new TicketModel().hydrate(data);
    }

    getEventListener(): Observable<{ event: string, documentId, document?: TicketModel }> {
        return this.sse.getEventListener('tickets').pipe(
            map((message: any) => {
                if (message.document) {
                    message.document = this.createModel(message.document);
                }
                return message;
            })
        );
    }

    findTickets() {
        return this.api.get(`tickets`).pipe(
            map(response => response.data.map(this.createModel))
        );
    }

    getTicket(id: string, options: { lock?: string } = {}) {
        return this.api.get(`tickets/${id}`, { params: options }).pipe(
            map(response => this.createModel(response.data))
        );
    }

    createTicket(ticket: TicketModel) {
        return this.api.post('tickets', ticket.extract()).pipe(
            map(response => this.createModel(response.data)),
            tap(_ => this.updateRecentTags(ticket.tags || []))
        );
    }

    updateTicket(ticket: TicketModel) {
        return this.api.put(`tickets/${ticket._id}`, ticket.extract()).pipe(
            map(response => this.createModel(response.data)),
            tap(_ => this.updateRecentTags(ticket.tags || []).toPromise())
        );
    }

    archiveTicket(ticket: TicketModel) {
        return this.api.delete(`tickets/${ticket._id}`);
    }

    searchTickets(value: string, page: number) {
        const params = {
            s: value,
            page: page.toString() || '1'
        };

        return this.api.get(`tickets/search`, { params });
    }

    getRecentTags(): string[] {
        return this.accountService.getCurrentAccount().appData.recentTags || [];
    }

    updateRecentTags(recentTags: string[]) {
        const user = this.accountService.getCurrentAccount();
        const tags = [...recentTags, ...this.getRecentTags()];

        user.appData.recentTags = tags.filter((v,i) => tags.indexOf(v) === i);

        return this.api.put(`users/${user._id.toString()}/application/userData`, user.appData);
    }

    getActivityDrafts(ticketId: string): any[] {
        const drafts = this.accountService.getCurrentAccount().appData[`activity-drafts-${ticketId}`] || [];

        return drafts.map(raw => this.createModel(raw));
    }

    updateActivityDrafts(ticketId: string, drafts: ActivityModel[]) {
        const user = this.accountService.getCurrentAccount();

        user.appData[`activity-drafts-${ticketId}`] = drafts;

        return this.api.put(`users/${user._id.toString()}/application/userData`, user.appData);
    }
}
