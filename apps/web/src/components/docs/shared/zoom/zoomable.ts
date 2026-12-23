import resourceLocation from '@repo/shared/resourceLocation';

export const DATA_ZOOMABLE = 'data-zoomable';
export const DATA_FILE_NAME = 'data-file-name';
export const DATA_ZOOM_SRC = 'data-zoom-src';

export function zoomable(id?: string): Record<string, string | undefined> {
  return { [DATA_ZOOMABLE]: '', [DATA_FILE_NAME]: id && resourceLocation.toDisplayString(id) };
}

export function zoomableThumbnail(src: string, name: string): Record<string, string> {
  return { [DATA_ZOOMABLE]: '', [DATA_FILE_NAME]: name, [DATA_ZOOM_SRC]: src };
}
