import { promises as fs } from 'fs';
import { DataFormat } from '../../abstractions/data-format.js';
import { DataProvider } from '../../abstractions/data-provider.js';
import { RawData } from '../../abstractions/raw-data.js';

export interface FsDataProviderRequest {
  path: string;
  format: DataFormat;
}

export class FsDataProvider implements DataProvider<FsDataProviderRequest, FsDataProviderRequest> {
  async fetch(request: FsDataProviderRequest): Promise<RawData> {
    if (request.format === 'binary') {
      const buffer = await fs.readFile(request.path);

      return {
        body: new Uint8Array(buffer),
        format: 'binary',
        contentType: undefined, // Could infer from file extension if needed
      };
    }

    const text = await fs.readFile(request.path, 'utf-8');

    return {
      body: text,
      format: request.format,
      contentType: undefined,
    };
  }

  async save(request: FsDataProviderRequest, data: RawData): Promise<void> {
    if (request.format === 'binary') {
      if (!(data.body instanceof Uint8Array)) {
        throw new Error('FsDataProvider.save: expected Uint8Array body for binary save');
      }
      await fs.writeFile(request.path, Buffer.from(data.body));
      return;
    }

    if (typeof data.body !== 'string') {
      throw new Error('FsDataProvider.save: expected string body for text save');
    }

    await fs.writeFile(request.path, data.body, 'utf-8');
  }
}