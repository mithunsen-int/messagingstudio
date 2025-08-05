import { BrandRequest, BrandResponse } from "@/types/customBrand";
import { MrsApi } from "@/utils/MrsApi";

class BrandService {
    private readonly API_BASE_URL = MrsApi.baseUrl;

    async getBrand(brandID: string) {
        const response = await MrsApi.client.get<BrandResponse>(`${this.API_BASE_URL}/brands/${brandID}`);
        return response.data;
    }
    
    async createBrand(brandData: BrandRequest) {
        const response = await MrsApi.client.post<BrandResponse>(`${this.API_BASE_URL}/brands`, brandData);
        return response.data;
    }

    async updateBrand(brandID: string, brandData: BrandRequest) {
        const response = await MrsApi.client.put<BrandResponse>(`${this.API_BASE_URL}/brands/${brandID}`, brandData);
        return response.data;
    }

    async uploadLogo(brandID: string, file: File) {
        const formData = new FormData();
        formData.append('logo', file);

        const response = await MrsApi.client.post<BrandResponse>(
            `${this.API_BASE_URL}/brands/${brandID}/logo`,
            formData,
            {
                headers: {
                    'Content-Type': 'multipart/form-data',
                },
            }
        );
        return response.data;
    }
}

// Export an instance for use elsewhere
export const brandService = new BrandService();