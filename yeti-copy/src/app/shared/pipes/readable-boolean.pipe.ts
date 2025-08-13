import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'readableBoolean'
})
export class ReadableBooleanPipe implements PipeTransform {

  transform(value: boolean): string {
    return value === true ? 'Yes' : 'No';
  }

}
