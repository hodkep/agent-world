import type { DownloadInfo } from '../../shared/downloads'

/** The list with this download added, or updated where it already is. */
export const withDownload = (list: DownloadInfo[], d: DownloadInfo): DownloadInfo[] => (list.some((x) => x.id === d.id) ? list.map((x) => (x.id === d.id ? d : x)) : [...list, d])

/** Without what has ended: what is still coming in stays. */
export const clearFinished = (list: DownloadInfo[]): DownloadInfo[] => list.filter((x) => x.state === 'progressing')

/** How much of the file has come, 0 to 100; null when the page did not say how big it is. */
export const percent = (d: DownloadInfo): number | null => (d.total > 0 ? Math.min(100, Math.round((d.received / d.total) * 100)) : null)

export function sizeText(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${Math.round((bytes / 1024) * 10) / 10} KB`
  return `${Math.round((bytes / (1024 * 1024)) * 10) / 10} MB`
}
