import { DomainModel } from '../../../../abstractions/domain-model.js';

export class User extends DomainModel {
  constructor(
    public id: number,
    public email: string,
    public firstName: string,
    public lastName: string
  ) {
    super();
  }

  get fullName(): string {
    return `${this.firstName} ${this.lastName}`;
  }
}