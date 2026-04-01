import { DataProvider } from '../../abstractions/data-provider.js';
import { Mapper } from '../../abstractions/mapper.js';
import { DomainModel } from '../../abstractions/domain-model.js';
import { CodecRegistry } from './codec-registry.js';

export class ExternalDataLoader<TRequest, TDto, TDomain extends DomainModel> {
  constructor(
    private readonly dataProvider: DataProvider<TRequest>,
    private readonly codecRegistry: CodecRegistry,
    private readonly mapper: Mapper<TDto, TDomain>,
  ) {}

  async load(request: TRequest): Promise<TDomain> {
    const rawData = await this.dataProvider.fetch(request);
    const codec = this.codecRegistry.get(rawData.format);
    const decodedData = codec.decode(rawData) as TDto;

    return this.mapper.fromDTO(decodedData);
  }
}
