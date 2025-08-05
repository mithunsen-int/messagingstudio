import { PhoneNumber } from '@/components/features/campaign/RBMNumbersTable';
import { MrsApi } from '../utils/MrsApi';
import { Audience } from '@/utils/campaignTypes';

export interface FileAudience {
  fileName: string;
  fileSize: number;
  fileType: string;
  type: 'file';
}

export interface ManualAudience {
  numbers: string[];
  type: 'upload';
}

export interface PreviousListAudience {
  previousListId: string;
  type: 'previous';
}

export type AudienceData = FileAudience | ManualAudience | PreviousListAudience;

export interface AudienceSetupRequest {
  audience: AudienceData;
  agentId: string;
}

export interface AudienceSetupResponse {
  success: boolean;
  audienceId?: string;
  message: string;
  count?: number;
}

export class AudienceService {
  private static instance: AudienceService;
  private constructor() {}

  private readonly API_BASE_URL = MrsApi.baseUrl;

  public static getInstance(): AudienceService {
    if (!AudienceService.instance) {
      AudienceService.instance = new AudienceService();
    }
    return AudienceService.instance;
  }

  /**
   * Main service function to handle all three audience setup methods
   */
  async setupAudience(data: AudienceSetupRequest): Promise<AudienceSetupResponse> {
    try {
      const { audience, agentId } = data;

      switch (audience.type) {
        case 'file':
          return await this.handleFileUpload(audience, agentId);

        case 'upload':
          return await this.handleManualNumbers(audience, agentId);

        case 'previous':
          return await this.handlePreviousList(audience, agentId);

        default:
          throw new Error('Invalid audience type');
      }
    } catch (error) {
      console.error('Audience setup error:', error);
      throw error;
    }
  }

  /**
   * Handle file upload audience
   */
  private async handleFileUpload(audience: FileAudience, agentId: string): Promise<AudienceSetupResponse> {
    try {
      // Create FormData for file upload
      const formData = new FormData();

      // You'll need to get the actual file object from somewhere
      // This is typically passed from the React component
      const fileInput = document.querySelector('input[type="file"]') as HTMLInputElement;
      const file = fileInput?.files?.[0];

      if (!file) {
        throw new Error('No file selected');
      }

      formData.append('file', file);
      formData.append('fileName', audience.fileName);
      formData.append('fileType', audience.fileType);
      formData.append('type', audience.type);
      formData.append('agentId', agentId);


      const response = await MrsApi.client.post(
        `${this.API_BASE_URL}/campaign/audience/upload-file`,
        formData,
        {
          headers: {
            'Content-Type': 'multipart/form-data',
          },
        },
      );

      return {
        success: true,
        audienceId: response.data.audienceId,
        message: `File uploaded successfully. ${response.data.count} numbers processed.`,
        count: response.data.count,
      };
    } catch (error) {
      throw new Error(`File upload failed: ${error}`);
    }
  }

  /**
   * Handle manual number entry
   */
  private async handleManualNumbers(audience: ManualAudience, agentId: string): Promise<AudienceSetupResponse> {
    try {
      if (!audience.numbers || audience.numbers.length === 0) {
        throw new Error('No numbers provided');
      }

      // Validate phone numbers
      const validNumbers = this.validatePhoneNumbers(audience.numbers);

      const response = await MrsApi.client.post(
        `${this.API_BASE_URL}/campaign/audience/manual-upload`,
        {
          numbers: validNumbers,
          type: audience.type,
          agentId: agentId,
        },
      );

      return {
        success: true,
        audienceId: response.data.audienceId,
        message: `${validNumbers.length} numbers added successfully.`,
        count: validNumbers.length,
      };
    } catch (error) {
      throw new Error(`Manual upload failed: ${error}`);
    }
  }

  /**
   * Handle previous list selection
   */
  private async handlePreviousList(audience: PreviousListAudience, agentId: string): Promise<AudienceSetupResponse> {
    try {
      if (!audience.previousListId) {
        throw new Error('No previous list ID provided');
      }

      const response = await MrsApi.client.post(
        `${this.API_BASE_URL}/campaign/audience/previous-list`,
        {
          previousListId: audience.previousListId,
          type: audience.type,
          agentId: agentId,
        },
      );

      return {
        success: true,
        audienceId: response.data.audienceId,
        message: `Previous list loaded successfully. ${response.data.count} numbers loaded.`,
        count: response.data.count,
      };
    } catch (error) {
      throw new Error(`Previous list loading failed: ${error}`);
    }
  }

  /**
   * Validate phone numbers format
   */
  private validatePhoneNumbers(numbers: string[]): string[] {
    const phoneRegex = /^[+]?[1-9]\d{1,14}$/; // Basic international phone number format

    return numbers.filter((number) => {
      const cleanNumber = number.replace(/\s+/g, '');
      return phoneRegex.test(cleanNumber);
    });
  }

  /**
   * Get list of previous audience lists
   */
  async getPreviousLists(): Promise<
    { _id: string; name: string}[]
  > {
    try {
      const response = await MrsApi.client.get(`${this.API_BASE_URL}/campaign/audience`);
      return response.data;
    } catch (error) {
      console.error('Failed to fetch previous lists:', error);
      throw error;
    }
  }

  /**
   * Upload file with progress tracking
   */
  async uploadFileWithProgress(
    file: File,
    onProgress?: (progress: number) => void,
  ): Promise<AudienceSetupResponse> {
    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('fileName', file.name);
      formData.append('fileType', file.type);
      formData.append('type', 'file');

      const response = await MrsApi.client.post(
        `${this.API_BASE_URL}/audience/upload-file`,
        formData,
        {
          headers: {
            'Content-Type': 'multipart/form-data',
          },
          onUploadProgress: (progressEvent) => {
            if (onProgress && progressEvent.total) {
              const progress = Math.round((progressEvent.loaded * 100) / progressEvent.total);
              onProgress(progress);
            }
          },
        },
      );

      return {
        success: true,
        audienceId: response.data.audienceId,
        message: `File uploaded successfully. ${response.data.count} numbers processed.`,
        count: response.data.count,
      };
    } catch (error) {
      throw new Error(`File upload failed: ${error}`);
    }
  }

  /*  * Get audience details by ID */
  async getNumbersByAudianceId(
    audienceId: string,
    page: number = 1,
    limit: number = 10,
  ): Promise<PhoneNumber[]> {
    try {
      const response = await MrsApi.client.get(
        `${this.API_BASE_URL}/campaign/audience/${audienceId}/msisdns`,
        {
          params: {
            page,
            limit,
          },
        },
      );
      return response.data.data;
    } catch (error) {
      console.error('Failed to fetch audience details:', error);
      throw error;
    }
  }

  /* Delete msisdns from audience */
  async deleteMsisdnsFromAudience(
    audienceId: string,
    msisdns: string[],
  ): Promise<{ success: boolean; deletedCount: number; message: string }> {
    try {
      const response = await MrsApi.client.delete(
        `${this.API_BASE_URL}/campaign/audience/msisdns`,
        {
          data: {
            audienceId,
            msisdns,
          },
        },
      );
      return {
        success: true,
        deletedCount: response.data.deletedCount,
        message: `${response.data.deletedCount} MSISDNs deleted successfully`,
      };
    } catch (error) {
      console.error('Failed to delete MSISDNs:', error);
      throw new Error(`Delete failed: ${error}`);
    }
  }

  async getAudianceById(audienceId: string): Promise<Audience> {
    const response = await MrsApi.client.get(`${this.API_BASE_URL}/campaign/audience/${audienceId}`);
    return response.data;
  }

  async getTotalCountByAudienceId(audienceId: string): Promise<number> {
    try {
      const response = await MrsApi.client.get(
        `${this.API_BASE_URL}/campaign/audience/${audienceId}/msisdns/count`,
      );
      return response.data.count;
    } catch (error) {
      console.error('Failed to fetch total count:', error);
      throw error;
    }
  }
}
