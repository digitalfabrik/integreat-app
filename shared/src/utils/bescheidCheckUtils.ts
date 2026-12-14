const PDF_PAGE_PATTERN = /\/Type\s*\/Page(?![A-Za-z])/g

export const hasExtension = (fileName: string, extensions: string[]): boolean =>
  extensions.some(extension => fileName.toLowerCase().endsWith(extension))

export const isPdf = (fileName: string): boolean => hasExtension(fileName, ['.pdf'])

// Without a PDF parser, compressed or incrementally edited PDFs may be miscounted
export const countPages = async (file: File): Promise<number> =>
  isPdf(file.name)
    ? (new TextDecoder('latin1').decode(await file.arrayBuffer()).match(PDF_PAGE_PATTERN)?.length ?? 0)
    : 1
