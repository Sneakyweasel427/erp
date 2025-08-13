import { Injectable } from '@angular/core';
import { HttpEvent, HttpInterceptor, HttpHandler, HttpRequest, HttpResponse, HttpErrorResponse } from '@angular/common/http';
import { Observable, TimeoutError } from 'rxjs';
import { finalize, tap } from 'rxjs/operators';

import { LoggerService } from '../services/logger.service';

@Injectable()
export class LoggingInterceptor implements HttpInterceptor {
    constructor(private logger: LoggerService) { }

    intercept(request: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
        const startTime = Date.now();
        let response: any;

        return next.handle(request).pipe(
            tap(
                event => { response = (event instanceof HttpResponse) ? event : null; },
                error => { response = error; }
            ),
            finalize(() => {
                const elapsedTime = Date.now() - startTime;
                const logData: { [key: string]: any } = {};
                let message = `${request.method} ${request.urlWithParams}`;

                switch (true) {
                    case (response instanceof HttpResponse):
                        message += `: ${response.status} ${response.statusText} in ${elapsedTime}ms`;
                        logData.responseBody = JSON.stringify(response.body);
                        logData.requestBody = request.body;
                        break;
                    case (response instanceof HttpErrorResponse):
                        message += `: ${response.status} ${response.statusText} in ${elapsedTime}ms`;
                        break;
                    case (response instanceof TimeoutError):
                        message += `: ${response.name}`;
                        break;
                }

                this.logger.addLog(LoggerService.TYPE_HTTP_REQUEST, message, logData);
            })
        );
    }
}
