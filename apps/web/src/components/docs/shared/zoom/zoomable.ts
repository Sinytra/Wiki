import resourceLocation from '@repo/shared/resourceLocation';

export const DATA_ZOOMABLE = 'data-zoomable';
export const DATA_FILE_NAME = 'data-file-name';

export function zoomable(id?: string): Record<string, string | undefined> {
  return { [DATA_ZOOMABLE]: '', [DATA_FILE_NAME]: id && resourceLocation.toDisplayString(id) };
}
