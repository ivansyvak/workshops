import { RawData } from './raw-data.js';

export interface DataProvider<TRequest = void, TSaveRequest = TRequest> {
  fetch(request: TRequest): Promise<RawData>;
  save(request: TSaveRequest, data: RawData): Promise<void>;
}
