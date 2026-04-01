import { DomainModel } from './domain-model.js';

export abstract class Mapper<TDto, TDomain extends DomainModel> {
  abstract fromDTO(dto: TDto): TDomain;
  abstract toDTO(domain: TDomain): TDto;
}
