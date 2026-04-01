import { DataFormat } from '../../abstractions/data-format.js';
import { DataProvider } from '../../abstractions/data-provider.js';
import { RawData } from '../../abstractions/raw-data.js';

export interface HttpDataProviderRequest {
  url: string;
  method?: 'GET' | 'POST';
  headers?: Record<string, string>;
  body?: string;
  format: DataFormat;
}

export class HttpDataProvider implements DataProvider<HttpDataProviderRequest, HttpDataProviderRequest> {
  async fetch(request: HttpDataProviderRequest): Promise<RawData> {
    const response = await fetch(request.url, {
      method: request.method ?? 'GET',
      headers: request.headers,
      body: request.body,
    });

    if (!response.ok) {
      throw new Error(`HTTP error: ${response.status}`);
    }

    if (request.format === 'binary') {
      const buffer = await response.arrayBuffer();

      return {
        body: new Uint8Array(buffer),
        format: 'binary',
        contentType: response.headers.get('content-type') ?? undefined,
      };
    }

    const text = await response.text();

    return {
      body: text,
      format: request.format,
      contentType: response.headers.get('content-type') ?? undefined,
    };
  }

  async save(request: HttpDataProviderRequest, data: RawData): Promise<void> {
    const body = typeof data.body === 'string' ? data.body : new TextDecoder().decode(data.body);

    const response = await fetch(request.url, {
      method: request.method ?? 'POST',
      headers: {
        'Content-Type': request.format === 'json' ? 'application/json' : request.format === 'xml' ? 'application/xml' : 'application/octet-stream',
        ...request.headers,
      },
      body,
    });

    if (!response.ok) {
      throw new Error(`HTTP save error: ${response.status}`);
    }
  }
}
