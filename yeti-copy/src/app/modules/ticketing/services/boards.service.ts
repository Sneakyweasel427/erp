import { Injectable } from '@angular/core';
import { of } from 'rxjs';
import { map, tap } from 'rxjs/operators';
import isEmpty from 'ramda/es/isEmpty';

import { ApiService } from 'src/app/core/services/api.service';
import { BoardModel } from '../models/board.model';

@Injectable({
  providedIn: 'root'
})
export class BoardsService {

    private cachedBoards: BoardModel[];

    constructor(private api: ApiService) { }

    private createModel(data) {
        if (isEmpty(data)) { return null; }

        return new BoardModel().hydrate(data);
    }

    findBoards() {
        if (this.cachedBoards) {
            return of(this.cachedBoards);
        } else {
            return this.api.get(`ticket-boards`).pipe(
                map(response => response.data.map(this.createModel)),
                tap((boards) => this.cachedBoards = boards)
            );
        }
    }

    getBoard(id: string) {
        if (this.cachedBoards) {
            return of(this.cachedBoards.find((board) => board._id === id));
        } else {
            return this.api.get(`ticket-boards/${id}`).pipe(
                map(response => this.createModel(response.data))
            );
        }
    }
}
