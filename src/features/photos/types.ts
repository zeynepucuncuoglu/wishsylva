import type {
    PhotoAsset,
    ValidationFailureReason,
    WorkingCopy,
} from '../../core/images/types';

/** Expected, user-facing failures from image decoding. */
export type DecodeFailureReason =
    | 'unreadable-image'
    | 'thumbnail-failed'
    | 'working-copy-failed'
    /** A HEIF/HEIC photo in a browser that cannot decode HEIC itself. */
    | 'heic-unsupported';

/** Every reason a single file can be rejected, for UI messages. */
export type UploadFailureReason = ValidationFailureReason | DecodeFailureReason;

/** Result of decoding one image with the browser's built-in decoders. */
export type NativeDecodeResult =
    | {
          readonly success: true;
          readonly width: number;
          readonly height: number;
          readonly thumbnail: Blob;
          readonly workingCopy: WorkingCopy;
      }
    | {
          readonly success: false;
          readonly reason:
              | 'unreadable-image'
              | 'thumbnail-failed'
              | 'working-copy-failed'
              | 'image-too-large';
      };

export type ImageProcessResult =
    | {
          readonly success: true;
          readonly width: number;
          readonly height: number;
          readonly thumbnail: Blob;
          readonly workingCopy: WorkingCopy;
          /** See PhotoAsset.renderSource. */
          readonly renderSource: Blob;
      }
    | {
          readonly success: false;
          readonly reason: DecodeFailureReason | 'image-too-large';
      };

/** Decodes one file. Must not throw for bad user files; return a failure. */
export type ImageProcessor = (file: File) => Promise<ImageProcessResult>;

export interface UploadRejection {
    readonly fileName: string;
    readonly reason: UploadFailureReason;
}

export interface UploadProgress {
    readonly completed: number;
    readonly total: number;
}

export type UploadReport =
    | {
          /** The whole selection was refused; no file was processed. */
          readonly kind: 'limit-exceeded';
          readonly selected: number;
          readonly remaining: number;
      }
    | {
          readonly kind: 'processed';
          readonly accepted: readonly PhotoAsset[];
          readonly rejected: readonly UploadRejection[];
      };

/** What the UI shows after an upload finishes. Holds no Files or Blobs. */
export type UploadFeedback =
    | {
          readonly kind: 'limit-exceeded';
          readonly selected: number;
          readonly remaining: number;
      }
    | {
          readonly kind: 'processed';
          readonly addedCount: number;
          readonly rejected: readonly UploadRejection[];
      }
    | { readonly kind: 'unexpected-error' };

/** Runtime view of a photo: the persistent asset plus derived resources. */
export interface PhotoItem {
    readonly asset: PhotoAsset;
    /** Object URL for asset.thumbnail. Owned and revoked by PhotoProvider. */
    readonly thumbnailUrl: string;
}
