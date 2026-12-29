import type { CharacterConfig } from '@/types/game';
import { DEFAULT_PLAYER_CONFIG } from '@/config/characterPresets';

export type GenerationJobStatus =
  | 'idle'
  | 'validating'
  | 'queued'
  | 'processing'
  | 'completed'
  | 'failed';

export interface ImageValidationResult {
  valid: boolean;
  reason?: string;
}

export interface AvatarGenerationJob {
  jobId: string;
  status: GenerationJobStatus;
  progress: number;
  isMock: boolean;
  notice: string;
  resultConfig?: Partial<CharacterConfig>;
  error?: string;
}

export interface AvatarGenerationAdapter {
  readonly providerName: string;
  readonly isMock: boolean;
  validateImage(file: File): Promise<ImageValidationResult>;
  submitGenerationJob(
    file: File,
    baseConfig: CharacterConfig,
    targetRole: 'player'
  ): Promise<AvatarGenerationJob>;
  getJobStatus(jobId: string): Promise<AvatarGenerationJob>;
  retrieveAsset(jobId: string): Promise<Partial<CharacterConfig> | null>;
}

const ALLOWED_MIME_TYPES = ['image/png', 'image/jpeg', 'image/webp'];
const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5MB

/**
 * Mock implementation of the AI avatar generation pipeline.
 * Clearly identifies mock results and derives a stylized procedural preset
 * without storing or transmitting any user image or generating real-person replicas.
 */
export class MockAvatarGenerationAdapter implements AvatarGenerationAdapter {
  readonly providerName = 'Mock Procedural Avatar Adapter (Prototype)';
  readonly isMock = true;
  private jobs = new Map<string, AvatarGenerationJob>();

  async validateImage(file: File): Promise<ImageValidationResult> {
    if (!ALLOWED_MIME_TYPES.includes(file.type)) {
      return {
        valid: false,
        reason: 'Unsupported file format. Please select a PNG, JPEG, or WebP image.',
      };
    }
    if (file.size > MAX_FILE_SIZE_BYTES) {
      return {
        valid: false,
        reason: 'Image exceeds the 5 MB limit.',
      };
    }
    return { valid: true };
  }

  async submitGenerationJob(
    file: File,
    baseConfig: CharacterConfig,
    targetRole: 'player'
  ): Promise<AvatarGenerationJob> {
    if (targetRole !== 'player') {
      throw new Error('Image-based generation is restricted to player avatars only.');
    }

    const validation = await this.validateImage(file);
    if (!validation.valid) {
      const failed: AvatarGenerationJob = {
        jobId: `mock-fail-${Date.now()}`,
        status: 'failed',
        progress: 0,
        isMock: true,
        notice: 'Mock adapter validation failed.',
        error: validation.reason,
      };
      this.jobs.set(failed.jobId, failed);
      return failed;
    }

    const jobId = `mock-job-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    // Derive deterministic stylized preset from filename hash (never stores image)
    const hash = Array.from(file.name).reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
    const upperStyles = ['tactical-jacket', 'hoodie', 'suit', 'armor'] as const;
    const hairStyles = ['short', 'spiky', 'long', 'mohawk'] as const;
    const accentColors = ['#991b1b', '#1e3a8a', '#065f46', '#27272a'];

    const generated: Partial<CharacterConfig> = {
      ...DEFAULT_PLAYER_CONFIG,
      id: baseConfig.id,
      name: baseConfig.name,
      upperClothing: upperStyles[hash % upperStyles.length],
      upperColor: accentColors[hash % accentColors.length],
      hairStyle: hairStyles[(hash >> 1) % hairStyles.length],
      accessories: hash % 2 === 0 ? ['visor', 'gloves'] : ['headset', 'gloves'],
      modelAssetRef: `mock://stylized-avatar-${hash % 99}`,
      generationSource: 'mock-ai',
      updatedAt: Date.now(),
    };

    const job: AvatarGenerationJob = {
      jobId,
      status: 'queued',
      progress: 20,
      isMock: true,
      notice:
        'Mock AI Avatar Generator: No external AI model is connected. Generating a stylized procedural configuration.',
      resultConfig: generated,
    };
    this.jobs.set(jobId, job);
    return job;
  }

  async getJobStatus(jobId: string): Promise<AvatarGenerationJob> {
    const job = this.jobs.get(jobId);
    if (!job) {
      return {
        jobId,
        status: 'failed',
        progress: 0,
        isMock: true,
        notice: 'Mock job not found.',
        error: 'Job ID does not exist.',
      };
    }

    if (job.status === 'queued') {
      job.status = 'processing';
      job.progress = 65;
    } else if (job.status === 'processing') {
      job.status = 'completed';
      job.progress = 100;
    }

    return { ...job };
  }

  async retrieveAsset(jobId: string): Promise<Partial<CharacterConfig> | null> {
    const job = this.jobs.get(jobId);
    if (!job || job.status !== 'completed') return null;
    return job.resultConfig ?? null;
  }
}

export const avatarGenerationAdapter: AvatarGenerationAdapter =
  new MockAvatarGenerationAdapter();
