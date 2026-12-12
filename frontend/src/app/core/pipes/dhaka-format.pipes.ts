import { Pipe, PipeTransform } from '@angular/core';
import { formatDhakaDate, formatDhakaDateTime, formatTaka } from '../utils/dhaka-date.util';

@Pipe({
  name: 'dhakaDateTime',
  standalone: true,
})
export class DhakaDateTimePipe implements PipeTransform {
  transform(value: string | Date | null | undefined): string {
    return formatDhakaDateTime(value);
  }
}

@Pipe({
  name: 'dhakaDate',
  standalone: true,
})
export class DhakaDatePipe implements PipeTransform {
  transform(value: string | Date | null | undefined): string {
    return formatDhakaDate(value);
  }
}

@Pipe({
  name: 'taka',
  standalone: true,
})
export class TakaPipe implements PipeTransform {
  transform(value: number | null | undefined): string {
    return formatTaka(value);
  }
}
