import { Subject, Subscription } from 'rxjs';
import { tap, map } from 'rxjs/operators';

import { ApiService } from '../services/api.service';
import { BaseModel } from './base.model';

export class CollectionHandler<T> {

    private apiService: ApiService;
    private endpoint: string;
    private dataModel: any;

    private requestParams: { [key: string]: any } = { page: 1 };
    private reservedParams = ['page', 'page_size', 's', 'f', 'o'];

    private total: number;
    private results: T[];

    onRequest: Subject<void> = new Subject();
    onResponse: Subject<T[]> = new Subject();

    constructor(apiService: ApiService, endpoint: string, dataModel: new () => BaseModel) {
        this.apiService = apiService;
        this.endpoint = endpoint;
        this.dataModel = dataModel;
    }

    subscribe(next?: (value: T[]) => void, error?: (error: any) => void): Subscription {
        return this.onResponse.subscribe(next, error);
    }

    /**
     * "get" functions for params and results
     */

    getPage(): number {
        return this.requestParams['page'];
    }

    getLastPage(): number | null {
        if (this.requestParams['page_size'] && this.total) {
            return Math.ceil(this.total / this.requestParams['page_size']);
        }

        return null;
    }

    getRange(): number[] | null {
        if (this.requestParams['page'] && this.requestParams['page_size'] && this.total) {
            return [
                (this.requestParams['page'] - 1) * this.requestParams['page_size'] + 1,
                (this.total < this.requestParams['page_size']) ? this.total : this.requestParams['page'] * this.requestParams['page_size']
            ];
        }

        return null;
    }

    getLimit(): number {
        return this.requestParams['page_size'];
    }

    getFilter(): string {
        return this.requestParams['f'];
    }

    getSearch(): string {
        return this.requestParams['s'];
    }

    getSort(): string {
        return this.requestParams['o'];
    }

    getTotal(): number {
        return this.total;
    }

    getResults(): T[] {
        return this.results;
    }

    getParams(): { [key: string]: any } {
        return this.requestParams;
    }

    /**
     * "set" functions for params that will affect the results
     */

    setSearch(search: string | null): this {
        this.requestParams['s'] = search;

        return this;
    }

    setPage(page: number | null): this {
        this.requestParams['page'] = page;

        return this;
    }

    setLimit(limit: number | null): this {
        this.requestParams['page_size'] = limit;

        return this;
    }

    setFilter(filter: string | null): this {
        this.requestParams['f'] = filter;

        return this;
    }

    setSort(sort: string | null): this {
        this.requestParams['o'] = sort;

        return this;
    }

    setParams(params: { [key: string]: any }): this {
        const reserved: Array<string> = Object.keys(params).filter(param => this.reservedParams.includes(param));
        if (reserved.length > 0) {
            console.error(`The following request params are not allowed to be manually changed: ${ reserved }`);
        } else {
            this.requestParams = params;
        }

        return this;
    }

    addParam(key: string, value: any): this {
        if (this.reservedParams.includes(key)) {
            console.error(`The following request param is not allowed to be manually changed: ${key}`);
        } else {
            this.requestParams[key] = value;
        }

        return this;
    }

    removeParam(key: string): this {
        if (this.reservedParams.includes(key)) {
            console.error(`The following request param is not allowed to be manually changed: ${key}`);
        } else {
            delete this.requestParams[key];
        }

        return this;
    }

    /**
     * Control functions that will launch a new request
     */

    request(): Promise<T[]> {
        this.onRequest.next();

        const params = {};
        for (const [key, value] of Object.entries(this.requestParams)) {
            if (value !== null && value !== undefined) { params[key] = value.toString(); }
        }

        return this.apiService.get(this.endpoint, { params }).pipe(
            tap((response) => {
                this.total = response.total;
                this.results = this.buildResults(response.data);
            }),
            tap(() => {
                if (!this.requestParams['page_size']) {
                    if (this.total > this.results.length) { this.setLimit(this.results.length); }
                }
            }),
            map(() => {
                return this.results;
            }),
            tap((response: any) => {
                this.onResponse.next(response);
            })
        ).toPromise();
    }

    nextPage() {
        return this.setPage(this.requestParams['page'] + 1).request();
    }

    prevPage() {
        return this.setPage(this.requestParams['page'] - 1).request();
    }

    goToPage(page: number) {
        return this.setPage(page).request();
    }

    changeLimit(limit: number) {
        let optimizedPage = 1;

        if (this.requestParams['page_size'] && this.total && this.total > limit) {
            optimizedPage = Math.ceil((this.requestParams['page'] * this.requestParams['page_size']) / limit);
        }

        return this.setLimit(limit)
            .setPage(optimizedPage)
            .request();
    }

    search(value: string) {
        return this.setSearch(value)
            .setPage(1)
            .setFilter(null)
            .setSort(null)
            .request();
    }

    filter(filter: string) {
        return this.setFilter(filter)
            .setPage(1)
            .request();
    }

    sort(sort: string) {
        return this.setSort(sort)
            .setPage(1)
            .request();
    }

    /**
     * Internal functions
     */

    private buildResults(data: { [key: string]: any }[]) {
        return data.map((entry) => new this.dataModel().hydrate(entry));
    }
}
