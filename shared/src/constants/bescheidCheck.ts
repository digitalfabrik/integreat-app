export const MAX_FILES = 10
export const MAX_FILE_SIZE_MB = 20
export const BYTES_PER_MB = 1_048_576
export const ACCEPTED_FILE_EXTENSIONS = ['.pdf', '.jpg', '.jpeg', '.png', '.heic']
export const ACCEPTED_FILE_EXTENSION_NAMES = ACCEPTED_FILE_EXTENSIONS.map(extension => extension.slice(1).toUpperCase())
export const MAX_PROGRESS = 100

export const BESCHEID_ENDPOINT_URL = 'https://igchat-inference.tuerantuer.org'

export const UNSUPPORTED_BESCHEID_TYPE = 'unsupported'

export const ANALYSIS_STAGES = {
  ocr: 'scanning',
  translate: 'translating',
  classify: 'evaluating',
  extraction: 'preparing',
} as const

export const ANALYSIS_STEPS = ['uploading', ...Object.values(ANALYSIS_STAGES), 'done'] as const

export type BescheidCheckProgressStatus = (typeof ANALYSIS_STEPS)[number]

export const RESIDENCE_STATUSES = ['noResidenceTitle', 'residenceTitle', 'germanCitizenship'] as const
export const AGE_GROUPS = ['under18', 'from18To25', 'from26'] as const
